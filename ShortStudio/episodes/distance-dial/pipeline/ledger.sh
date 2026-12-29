#!/bin/bash
set -eu
cd "$(dirname "$0")/../../.."
s=distance-dial
ep=episodes/$s
out=out/$s
stage_check() { node scripts/studio/workflow.mjs mark "$s" "$@" ; }
stage_check research "$ep/docs/DATA_STORY.md" "$ep/data/analysis/stats.json" "$ep/data/processed/days.json" "$ep/docs/REFERENCE_ANALYSIS.md" "$ep/pipeline/prepare.py"
stage_check script "$ep/storyboard/storyboard.json" "$ep/storyboard/storyboard.md"
# Instrumental project. Store the score and the explicit no-speech decision here.
stage_check voice "$ep/config/project.json" "$ep"/audio/music-*.wav
stage_check assets "$ep/blender/DistanceDial.blend" "$ep/docs/CREDITS.md" "$ep/audio/mechanism.wav" public/fonts/{DMSans-Variable,InstrumentSerif-Italic,JetBrainsMono-Variable}.ttf
stage_check edit "$ep"/pipeline/*.py "$ep/pipeline/studio.cpp" "$ep/pipeline/captions.mjs" "$ep/audio/mix.wav" "$ep/captions.json" "$out/captions.srt"
stage_check preview "$out/review/preview.mp4" "$out/review/qa-report.json"
stage_check review "$ep/docs/REVIEW.md" "$out/review/contact-sheet.jpg" "$out/review/transition-sheet.jpg"
if [ "${1:-}" = final ]; then
 stage_check final "$out/delivery/final.mp4" "$out/delivery/qa-report.json" "$out/delivery/quality-report.md" "$out/delivery/master-check.json" "$out/covers-v1/thumbnail.png"
fi
