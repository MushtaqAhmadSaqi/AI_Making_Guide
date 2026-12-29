# Can one day beat 32?
A 36-second vertical film built from 362 recorded activity distances. Start with [the board](storyboard/board.jpg), [data notes](docs/DATA_STORY.md) and [shot timings](storyboard/storyboard.md). The primary assets are in [the output folder](../../out/distance-dial/). The source archive is for editing and rebuilding. The videos and cover PNGs are separate downloads.

## What is editable
- Open blender/DistanceDial.blend in Blender 4.3. The 1,080 frames include the camera and 149 mesh objects. Date-named fins share three mesh profiles. Each of the two comparison groups has its own keyed sections. The native scene has an editable Cycles setup.
- The delivery look uses the exported Blender meshes and transforms with a custom CPU shader in pipeline/studio.cpp. A direct Cycles render will look different. The Blender file contains the 3D stage. Titles, screen-space rules, markers, grade and audio are added separately. Edit pipeline/titles.py and config/design-tokens.json for type and colors. Change pipeline/motion.py and geometry.py for the timeline and sculpture. The render pass reads the basic mesh topology and each object's first material shader index. Bake new modifiers before exporting. Keep the orthographic camera and material indices 0 through 7.
- The project includes the actual mesh cache used for delivery. The music WAV, mechanism WAV and full mix are in audio. Sound is instrumental with no narration. The separate SRT summarizes the visual text for accessibility. It is optional when watching the open-text version.
- See docs/CREDITS.md for sources, usage notes and privacy. The cleaned data contains daily distances and dates. The archive omits raw coordinates, profile, reference URL query parameters, generated continuation state, and the local tool environment.

## Reproduce from the repository or unpacked archive
Use a shell at the project root. The tested host was an Intel Mac with clang++, Node 26, uv and FFmpeg/FFprobe 9.1 on PATH. FFmpeg needs libx264, prores_ks, AAC, loudnorm, drawtext, freeze and black detection. The standard library handles the data preparation. No npm install is needed for this standalone pipeline.

```bash
cd ShortStudio/episodes/distance-dial
uv venv --python 3.11 .venv
uv pip install --python .venv/bin/python -r requirements.txt
source .venv/bin/activate
mkdir -p cache ../../out/distance-dial
clang++ -O3 -ffast-math -std=c++17 pipeline/studio.cpp -o cache/studio
# Only needed when the mesh cache is absent or the scene was edited
# python pipeline/export.py blender/DistanceDial.blend
python pipeline/verify.py
python pipeline/proof.py recheck
python pipeline/render.py preview preview-new
bash pipeline/qa.sh preview-new preview
# Inspect the moving proof, look at the QA sheets and check the audio first.
python pipeline/render.py final master-new
bash pipeline/qa.sh master-new final
python pipeline/audit_timeline.py storyboard/storyboard.json ../../out/distance-dial/master-new/final.mp4
python pipeline/audio_check.py ../../out/distance-dial/master-new/final.mp4
python pipeline/check_delivery.py master-new
python pipeline/covers.py covers-new
```

Use a fresh version directory for any change. If an interrupted render has no completed outputs, repeat the same render command to reuse finished shots. Intermediate .partial.mov files are replaced only within that render cache. For selective edits, copy only unchanged shot MOVs to the new cache directory before rendering. Each output directory gets its own numbered stills and QA. Existing MP4 and master files are protected by FFmpeg's no-overwrite option. An interrupted mux requires a new version folder.

## Regenerate source assets
Use a working copy to retain hand edits. These commands regenerate the source for this particular brief. The raw data step is optional. It reads the original external file without copying it into the project. No network access is required after installation.

```bash
python pipeline/prepare.py "$HOME/Downloads/saqi.json"
python pipeline/story.py
python pipeline/build.py
python pipeline/export.py
python pipeline/verify.py "$HOME/Downloads/saqi.json"
python pipeline/sound.py
# Only in a clean output directory without captions.srt
node pipeline/captions.mjs
```

On the test machine Blender required access to the normal macOS Metal device even for headless scene creation. If GPU initialization fails in a restricted shell, run the two bpy scripts from an authorized local terminal. For a quick geometry layout before Blender installation, pipeline/layout.py can build an approximate cache with NumPy. It replaces cache/meshes.bin, so run it only in a scratch copy. Restore the native export and verify it before producing a master. The shipped cache is from Blender.

The episode is deliberately bound to this dataset. For another story use the portable skill in ../../out/distance-dial/cinematic-data-visualization.zip. This archive has not been installed. Keep the validation workflow and design a new visual treatment.
