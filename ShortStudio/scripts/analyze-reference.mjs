import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const input = process.argv[2];
if (!input) {
  console.error('Usage: npm run analyze -- <path-to-authorized-video.mp4>');
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`File not found: ${input}`);
  process.exit(1);
}

const localBin = path.join(os.homedir(), '.local', 'bin');
const ffmpeg = fs.existsSync(path.join(localBin, 'ffmpeg')) ? path.join(localBin, 'ffmpeg') : 'ffmpeg';
const ffprobe = fs.existsSync(path.join(localBin, 'ffprobe')) ? path.join(localBin, 'ffprobe') : 'ffprobe';

const slug = path.basename(input, path.extname(input));
const outDir = path.resolve('references/analysis', slug);
fs.mkdirSync(outDir, {recursive: true});

const metaRaw = execFileSync(
  ffprobe,
  ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,sample_rate,channels', '-of', 'json', input],
  {encoding: 'utf8'},
);
const meta = JSON.parse(metaRaw);
fs.writeFileSync(path.join(outDir, 'metadata.json'), metaRaw);

const duration = Number(meta.format?.duration || 0);
const sheetPath = path.join(outDir, 'contact-sheet.jpg');
const fpsSample = duration > 0 ? Math.min(2, 12 / duration).toFixed(3) : '1';
execFileSync(
  ffmpeg,
  ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vf', `fps=${fpsSample},scale=270:-1,tile=4x3`, '-frames:v', '1', sheetPath],
);

let loudnessText = 'Audio stream not found or analysis failed.';
try {
  const res = execFileSync(ffmpeg, ['-hide_banner', '-i', input, '-af', 'ebur128=peak=true', '-f', 'null', '-'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  loudnessText = res.split('\n').slice(-12).join('\n');
} catch (err) {
  loudnessText = (err.stderr || '').toString().split('\n').slice(-12).join('\n');
}

const report = `# Reference Analysis: ${slug}

- **Source:** \`${input}\`
- **Duration:** \`${duration.toFixed(2)}s\`
- **Contact Sheet:** \`${sheetPath}\`
- **Streams:** \`${JSON.stringify(meta.streams, null, 2)}\`

## Loudness Summary (FFmpeg ebur128)
\`\`\`
${loudnessText.trim()}
\`\`\`
`;
fs.writeFileSync(path.join(outDir, 'report.md'), report);
console.log(`✅ Analyzed ${input}`);
console.log(`   Report: ${path.join(outDir, 'report.md')}`);
console.log(`   Contact sheet: ${sheetPath}`);
