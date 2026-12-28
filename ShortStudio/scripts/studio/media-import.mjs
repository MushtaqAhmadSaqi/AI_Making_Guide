#!/usr/bin/env node
/**
 * ShortStudio V3 — Local Media Intake & Provenance Importer
 * IMPORTANT: Performs validated LOCAL FILE IMPORT only (never automatic generation).
 *
 * Usage:
 *   node scripts/studio/media-import.mjs <source-file> --episode <slug> --origin <str> --license <cc0|ofl|original|licensed|unknown> [--credit <str>]
 */
import crypto from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';
const ffprobe = fs.existsSync(path.join(localBin, 'ffprobe')) ? path.join(localBin, 'ffprobe') : 'ffprobe';

const ALLOWED_LICENSES = new Set(['cc0', 'ofl', 'original', 'licensed', 'unknown']);
const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.mov', '.webm', '.wav', '.mp3', '.m4a']);

const args = process.argv.slice(2);
const srcPath = args.find((a) => !a.startsWith('--'));
const getOpt = (flag, fallback = null) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const episode = getOpt('--episode');
const origin = getOpt('--origin', 'local-user-file');
const license = (getOpt('--license', 'unknown') || 'unknown').toLowerCase();
const credit = getOpt('--credit', 'unspecified');

if (!srcPath || !episode) {
  console.error('Usage: node scripts/studio/media-import.mjs <file> --episode <slug> --origin <str> --license <cc0|ofl|original|licensed|unknown> [--credit <str>]');
  process.exit(1);
}
if (!fs.existsSync(srcPath)) {
  console.error(`REJECTED: File not found: ${srcPath}`);
  process.exit(1);
}
if (!ALLOWED_LICENSES.has(license)) {
  console.error(`REJECTED: Invalid --license "${license}". Allowed: ${[...ALLOWED_LICENSES].join(', ')}`);
  process.exit(1);
}

const ext = path.extname(srcPath).toLowerCase();
if (!ALLOWED_EXTS.has(ext)) {
  console.error(`REJECTED: Unsupported file extension "${ext}"`);
  process.exit(1);
}

// 1) Probe metadata
const probeRes = spawnSync(
  ffprobe,
  ['-v', 'error', '-show_entries', 'format=duration,format_name,size:stream=codec_type,codec_name,width,height', '-of', 'json', srcPath],
  {encoding: 'utf8'},
);
if (probeRes.status !== 0) {
  console.error(`REJECTED: Malformed/unreadable media file (${(probeRes.stderr || '').trim()})`);
  process.exit(1);
}
const probe = JSON.parse(probeRes.stdout || '{}');
const vStream = (probe.streams || []).find((s) => s.codec_type === 'video');
const aStream = (probe.streams || []).find((s) => s.codec_type === 'audio');
if (!vStream && !aStream) {
  console.error('REJECTED: No decodable video, image, or audio stream detected.');
  process.exit(1);
}

// 2) Full decode check via FFmpeg
const decRes = spawnSync(ffmpeg, ['-v', 'error', '-i', srcPath, '-f', 'null', '-'], {encoding: 'utf8'});
if (decRes.status !== 0) {
  console.error(`REJECTED: Failed FFmpeg decode test (${(decRes.stderr || '').trim().slice(0, 200)})`);
  process.exit(1);
}

const width = vStream ? Number(vStream.width) : null;
const height = vStream ? Number(vStream.height) : null;
const orientation =
  width && height ? (height > width ? 'portrait' : width > height ? 'landscape' : 'square') : 'audio-only';
const durationSec = probe.format?.duration ? Number(Number(probe.format.duration).toFixed(3)) : null;

// 3) SHA-256 checksum
const buf = fs.readFileSync(srcPath);
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

// 4) Non-destructive copy into public/episodes/<slug>/imported/
const destDir = path.join(root, 'public/episodes', episode, 'imported');
fs.mkdirSync(destDir, {recursive: true});
const baseName = path.basename(srcPath, ext).replace(/[^a-zA-Z0-9._-]/g, '_');
let destFile = path.join(destDir, `${baseName}${ext}`);
if (fs.existsSync(destFile)) {
  const existingSha = crypto.createHash('sha256').update(fs.readFileSync(destFile)).digest('hex');
  if (existingSha !== sha256) {
    destFile = path.join(destDir, `${baseName}-${sha256.slice(0, 8)}${ext}`);
  }
}
if (!fs.existsSync(destFile)) {
  fs.copyFileSync(srcPath, destFile);
}

// 5) Append provenance record
const manifestPath = path.join(root, 'episodes', episode, 'media-manifest.json');
fs.mkdirSync(path.dirname(manifestPath), {recursive: true});
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {episode, entries: []};

const reviewRequired = license === 'unknown';
const entry = {
  method: 'local-file-import',
  importedAt: new Date().toISOString(),
  sourceOriginal: path.resolve(srcPath),
  publicPath: path.relative(path.join(root, 'public'), destFile).replace(/\\/g, '/'),
  sha256,
  sizeBytes: buf.length,
  origin,
  credit,
  license,
  reviewRequired,
  dimensions: width && height ? `${width}x${height}` : null,
  orientation,
  durationSec,
};
manifest.entries = manifest.entries.filter((e) => e.sha256 !== sha256 || e.publicPath !== entry.publicPath);
manifest.entries.push(entry);
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

console.log(`IMPORT OK [local-file-import]: ${entry.publicPath}`);
console.log(`  Dimensions: ${entry.dimensions ?? 'audio'} (${orientation}) | Duration: ${durationSec ?? 'still'}s | SHA-256: ${sha256.slice(0, 12)}`);
if (reviewRequired) {
  console.warn('⚠️  LICENSE FLAG: license="unknown" -> reviewRequired=true. Verify rights before publishing!');
}
