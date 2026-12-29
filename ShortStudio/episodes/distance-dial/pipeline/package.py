"""Bundle the local edit, reusable skill and minimal studio dependencies without location traces."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
root=Path('../../..').resolve()
ep=Path.cwd()
studio=ep.parent.parent
items=[]
for pattern in ['README.md','requirements.txt','data/*/*.json','data/analysis/*.txt','config/*.json','docs/*.md','pipeline/*.py','pipeline/*.cpp','pipeline/*.sh','pipeline/*.mjs','blender/*.blend','audio/mechanism.wav','audio/music-*.wav','audio/mix.wav','storyboard/*.*','captions.json','cache/meshes.bin']:
 items.extend(ep.glob(pattern))
for pattern in ['public/fonts/DMSans-Variable.ttf','public/fonts/InstrumentSerif-Italic.ttf','public/fonts/JetBrainsMono-Variable.ttf','public/fonts/licenses/*','scripts/studio/qa.mjs','scripts/studio/contact-sheet.mjs','scripts/studio/thumb-check.mjs','src/studio/v3/core/captions.ts','out/distance-dial/captions.srt','out/distance-dial/delivery/quality-report.md']:
 items.extend(studio.glob(pattern))
items.append(studio/'out/distance-dial/cinematic-data-visualization.zip')
items.append(root/'CREDITS.md')
path=studio/'out/distance-dial/editable-project.zip'
with ZipFile(path,'x',compression=ZIP_DEFLATED,compresslevel=4) as z:
 for p in sorted(items):
  if not p.is_file() or '__pycache__' in p.parts or p.name in {'ledger.sh','package.py'}:continue
  assert p.name!='saqi.json' and p.suffix!='.dat'
  z.write(p,p.relative_to(root))
with ZipFile(path) as z:
 assert z.testzip() is None
 print(len(z.namelist()),'files',path.stat().st_size,'bytes')
