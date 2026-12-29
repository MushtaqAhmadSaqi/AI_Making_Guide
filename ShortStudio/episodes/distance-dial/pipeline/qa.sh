#!/bin/bash
set -eu
cd "$(dirname "$0")/../../.."
version="$1"
kind="$2"
res=1080x1920
if [ "$kind" = preview ]; then res=450x800; fi
node scripts/studio/qa.mjs "out/distance-dial/$version/$kind.mp4" --expect-duration 36 --fps 30 --res "$res" --seams 4.8,10.8,15.6,21.6,27.6,31.2 --captions episodes/distance-dial/captions.json --delivery
