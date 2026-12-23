from pathlib import Path
root=Path(__file__).resolve().parents[1]
# Explicit UTF-8 and LF so the build gives identical bytes on Windows, macOS and Linux.
read=lambda p:(root/p).read_text(encoding='utf-8')
version=read('VERSION').strip()
html=read('source/index.template.html').replace('__VERSION__',version)
replacements={'/*__CSS__*/':read('source/style.css'),'/*__THREE__*/':read('dist/vendor/three.min.js'),'/*__LOADER__*/':read('dist/vendor/gltf-loader.min.js'),'/*__MODELS__*/':read('dist/campus-models.js'),'/*__DATA__*/':read('dist/campus-data.js'),'/*__LANDMARKS__*/':read('source/landmarks.json'),'/*__HISTORY__*/':read('dist/history-data.js'),'/*__APP__*/':read('source/app.js')}
for marker,value in replacements.items():
 assert marker in html
 html=html.replace(marker,value)
assert '/*__' not in html
for target in ('dist/index.html','all-in-one.html','index.html'):
 (root/target).write_text(html,encoding='utf-8',newline='\n')
print(f'Built Princeton Atlas v{version}: {len(html.encode()):,} bytes')
