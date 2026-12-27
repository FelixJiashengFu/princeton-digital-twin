from pathlib import Path
from base64 import b64encode
import json
root=Path(__file__).resolve().parents[1]
# Explicit UTF-8 and LF so the build gives identical bytes on Windows, macOS and Linux.
read=lambda p:(root/p).read_text(encoding='utf-8')
version=read('VERSION').strip()
html=read('source/index.template.html').replace('__VERSION__',version)
html=html.replace('<!--ROOMS-->',read('source/rooms.html')).replace('<!--CATALOG-->',read('source/catalog.html'))
detail='\n'.join(read(p) for p in sorted((root/'source/detail').glob('*.js')))
exports=('prepareFinishes,roomInfo,createInterior,walkRoute,floorPlan,renderRoom,floorHit,createExterior,'
         'masonry,paving,glazingProgram,gardenSites,lampposts,foliageMaterial,lawnProgram,summerSky,nightSky,campusRenderer,'
         'partitionGround,campusEntry,roomGLB,ARCADES,byArcade,inArcade,carveArcades,arcadeStructures')
def webp(path):
    return 'data:image/webp;base64,'+b64encode(path.read_bytes()).decode('ascii')
previews={p.stem:webp(p) for p in sorted((root/'source/previews').glob('*.webp'))}
finishes=json.loads(read('source/finishes/credits.json'))
maps={k:[entry['mean'],webp(root/'source/finishes'/entry['file'])] for k,entry in finishes.items()}
detail="const AtlasDesign=(()=>{\n'use strict';\n"+detail+'\nreturn {'+exports+'};\n})();\nwindow.ROOM_PREVIEWS='+json.dumps(previews)+';'
replacements={'/*__CSS__*/':read('source/style.css'),'/*__THREE__*/':read('dist/vendor/three.min.js'),'/*__LOADER__*/':read('dist/vendor/gltf-loader.min.js'),'/*__MODELS__*/':read('dist/campus-models.js'),'/*__DATA__*/':read('dist/campus-data.js'),'/*__LANDMARKS__*/':read('source/landmarks.json'),'/*__HISTORY__*/':read('dist/history-data.js'),'/*__APP__*/':read('source/app.js')}
replacements['/*__CSS__*/']+='\n'+read('source/rooms.css')+'\n'+read('source/campus.css')
replacements['/*__APP__*/']='window.ATLAS_OILS='+json.dumps(webp(root/'source/finishes/oils.webp'))+';window.ATLAS_FINISHES='+json.dumps(maps)+';\n'+detail+'\n'+read('source/app.js').replace('/* room controller */',read('source/rooms.js'))
for marker,value in replacements.items():
 assert marker in html
 html=html.replace(marker,value)
assert '/*__' not in html
for target in ('dist/index.html','all-in-one.html','index.html'):
 (root/target).write_text(html,encoding='utf-8',newline='\n')
print(f'Built Princeton Atlas v{version}: {len(html.encode()):,} bytes')
