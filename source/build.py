from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
html=(root/'source/index.template.html').read_text()
replacements={'/*__CSS__*/':(root/'source/style.css').read_text(),'/*__THREE__*/':(root/'dist/vendor/three.min.js').read_text(),'/*__DATA__*/':(root/'dist/campus-data.js').read_text(),'/*__LANDMARKS__*/':(root/'source/landmarks.json').read_text(),'/*__APP__*/':(root/'source/app.js').read_text()}
for marker,value in replacements.items():
 assert marker in html
 html=html.replace(marker,value)
assert '/*__' not in html
(root/'dist/index.html').write_text(html)
(root/'all-in-one.html').write_text(html)
(root/'index.html').write_text(html)
print(f'Built standalone HTML: {len(html.encode()):,} bytes')
