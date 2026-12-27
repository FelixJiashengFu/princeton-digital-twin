// Static release checks for Princeton Atlas. Run from the repository root:
//   node qa/check.mjs
// Needs only Node 18+; it does not start a browser or a server.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url));
const text = p => read(p).toString('utf8');
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const version = text('VERSION').trim();
check(/^\d+\.\d+\.\d+$/.test(version), `VERSION is not semver: ${version}`);

const data = JSON.parse(text('dist/campus-data.json'));
const js = text('dist/campus-data.js');
check(js.startsWith('window.CAMPUS_DATA=') && js.trimEnd().endsWith(';'), 'campus-data.js wrapper changed');
check(JSON.stringify(JSON.parse(js.trim().slice('window.CAMPUS_DATA='.length, -1))) === JSON.stringify(data),
  'campus-data.js and campus-data.json differ');

const ids = data.buildings.map(b => b.id);
check(new Set(ids).size === ids.length, 'duplicate building ids');
const finite = v => Number.isFinite(v);
for (const b of data.buildings) {
  check(b.outer.length >= 3 && b.outer.every(p => p.length === 2 && p.every(finite)), `bad outline: ${b.id}`);
  check(b.holes.every(h => h.every(p => p.every(finite))), `bad hole: ${b.id}`);
  check(b.area > 0 && b.height > 0, `non-positive area or height: ${b.id}`);
}

const landmarks = JSON.parse(text('source/landmarks.json'));
const byId = new Set(ids);
for (const l of landmarks) {
  check(byId.has(l.id), `landmark not in model: ${l.id} ${l.en}`);
  check(/^https:\/\//.test(l.source), `landmark source is not https: ${l.id}`);
  check(typeof l.story === 'string' && l.story.length > 60, `landmark has no history story: ${l.id} ${l.en}`);
}
check(new Set(landmarks.map(l => l.id)).size === landmarks.length, 'duplicate landmark ids');
const app = text('source/app.js');
new vm.Script(app, { filename: 'source/app.js' }); // throws on a syntax error
// The tour walks every landmark in library order; the template must not hard-code a stop count.
check(/const tourOrder=L\.map\(l=>l\.id\)/.test(app), 'tour order is not derived from the landmark library');
check(!/id="tourStep">\s*\d/.test(text('source/index.template.html')), 'template hard-codes a tour stop count');
check(!/id="(resultCount|landmarkCount)">\s*\d/.test(text('source/index.template.html')), 'template hard-codes a landmark count');

// History layer: every official year must point at a real building, and the
// generated bundle must agree with the source file.
const history = JSON.parse(text('source/history.json'));
const historyJs = text('dist/history-data.js');
check(historyJs.startsWith('window.HISTORY_DATA=') && historyJs.trimEnd().endsWith(';'), 'history-data.js wrapper changed');
const historyData = JSON.parse(historyJs.trim().slice('window.HISTORY_DATA='.length, -1));
check(Object.keys(historyData.years).length === history.buildings.length, 'history-data.js year count differs from history.json');
for (const b of history.buildings) {
  check(byId.has(b.id), `history year points at a building outside the model: ${b.id} ${b.name}`);
  check(Number.isInteger(b.year) && b.year >= 1746 && b.year <= 2026, `implausible year: ${b.id} ${b.year}`);
}
for (const m of history.milestones) {
  check(Number.isInteger(m.year) && m.year >= 1746 && m.year <= 2026, `implausible milestone year: ${m.year}`);
  check(typeof m.zh === 'string' && m.zh.length > 4 && typeof m.en === 'string' && m.en.length > 4, `milestone lacks zh/en text: ${m.year}`);
  if (m.focus) check(byId.has(m.focus), `milestone focus is not in the model: ${m.year} ${m.focus}`);
}
check(history.milestones.every((m, i, a) => i === 0 || a[i - 1].year <= m.year), 'milestones are not sorted by year');
check(history.eras.length > 0 && history.eras.every(e => /^#[0-9a-f]{6}$/i.test(e.color)), 'era colour is not a hex value');
// Every landmark that has an official year must also carry it in the landmark library,
// so the detail panel and the time machine never disagree.
for (const l of landmarks) {
  const y = historyData.years[l.id];
  if (y) check(String(y.y) === String(l.year), `landmark year disagrees with official chronology: ${l.id} ${l.year} vs ${y.y}`);
}

const entries = ['index.html', 'all-in-one.html', 'dist/index.html'].map(p => [p, read(p)]);
const digest = b => createHash('sha256').update(b).digest('hex');
check(entries.every(([, b]) => digest(b) === digest(entries[0][1])), 'the three HTML entry points are not identical');
const html = entries[0][1].toString('utf8');
const sourceText=p=>text(p).replaceAll('\r\n','\n');
const detailFiles=readdirSync(new URL('../source/detail/',import.meta.url)).filter(p=>p.endsWith('.js')).sort();
const detail=detailFiles.map(n=>sourceText('source/detail/'+n)).join('\n');
const controller=sourceText('source/rooms.js');
new vm.Script(`(()=>{'use strict';\n${detail}\n})()`,{filename:'source/detail/'});
new vm.Script(sourceText('source/app.js').replace('/* room controller */',()=>controller),{filename:'Princeton Atlas app'});
check(html.includes(detail)&&html.includes(controller),'rebuilt HTML is missing scene or controller changes');
for(const p of ['source/rooms.css','source/campus.css','source/rooms.html','source/catalog.html']){
  check(html.includes(sourceText(p)),'stale UI resource: '+p);
}
check(!/\bfetch\(|XMLHttpRequest|import\(/.test(detail+controller),'offline scenes must not make network requests');
const roomInfo=vm.runInNewContext(sourceText('source/detail/00-survey.js')+'\n'+sourceText('source/detail/catalog.js')+'\nroomInfo');
const rooms=data.buildings.map(roomInfo).filter(Boolean);
const featured=rooms.filter(r=>r.featured);
check(rooms.length===899&&new Set(rooms.map(r=>r.type)).size===21,'review scene coverage and update documented totals');
check(landmarks.every(l=>featured.some(r=>r.id===l.id))&&featured.length===landmarks.length,'landmark without an interior');
const pictures=readdirSync(new URL('../source/previews/',import.meta.url)).filter(n=>n.endsWith('.webp'));
check(pictures.length===featured.length&&featured.every(r=>pictures.includes(r.id+'.webp'))&&pictures.every(p=>html.includes(read('source/previews/'+p).toString('base64'))),'missing room thumbnails');
check(featured.every(s=>s.study?.room&&s.study.refs.every(([author,url])=>author&&url.startsWith('https://'))),'missing study or reference');
check(featured.filter(r=>r.study.scope.includes('室内')).length===35,'review photo coverage');
check(new Set(featured.map(r=>r.study.room)).size===35,'expected distinct architectural profiles');
const photoIndex=text('PHOTO-STUDIES.md');
for(const {id,study} of featured){
  check(photoIndex.includes('#i='+id+'&p=')&&photoIndex.includes(study.note),'missing or outdated study in index '+id);
  for(const [,url] of study.refs){
    const destination=url.replaceAll(' ','%20').replaceAll('(','%28').replaceAll(')','%29');
    check(photoIndex.includes(']('+destination+')'),'missing study citation '+url);
  }
}
const finishes=JSON.parse(text('source/finishes/credits.json'));
check(Object.keys(finishes).length===12,'check material inventory');
for(const item of Object.values(finishes)){
  check(item.rights==='CC0 1.0'&&item.authors.length&&photoIndex.includes(item.source),'check attribution for '+item.file);
  check(html.includes(read('source/finishes/'+item.file).toString('base64')),'missing surface '+item.file);
}
check(html.includes(read('source/finishes/oils.webp').toString('base64')),'missing decorative art');
console.log('Room coverage:',rooms.length,'buildings,',featured.length,'landmarks,',pictures.length,'embedded previews');
check(!html.includes('\r\n'), 'built HTML has CRLF line endings');
check(!/\/\*__|__VERSION__/.test(html), 'an unreplaced build marker remains');
check(html.includes(`v${version}`), 'built HTML does not show the version');
check(!/<script[^>]+\bsrc=/i.test(html), 'built HTML loads an external script');
check(!/<link[^>]+href="(?!data:)/i.test(html), 'built HTML links an external resource');
check(!/\bfetch\(|XMLHttpRequest|import\(/.test(app), 'app.js makes a network request');

// Blender layer (v1.2.0): illustrative roofs and baked ground occlusion. The page
// works without it, but when it is bundled it must agree with the dataset.
const modelsJs = text('dist/campus-models.js');
check(modelsJs.startsWith('window.CAMPUS_MODELS=') && modelsJs.trimEnd().endsWith(';'), 'campus-models.js wrapper changed');
const models = JSON.parse(modelsJs.trim().slice('window.CAMPUS_MODELS='.length, -1));
check(models.version === version, `campus-models.js was packed for v${models.version}, not v${version}: rerun node tools/pack-models.mjs`);
check(JSON.stringify(models.bounds) === JSON.stringify(data.bounds), 'model bounds differ from campus-data bounds');
const roofCounts = models.counts;
const kinds = ['flat', 'hip', 'gable', 'hipped', 'hipped_failed_flat'];  // rect_to_contour and lowered are notes, not kinds
check(kinds.reduce((a, k) => a + (roofCounts[k] || 0), 0) === data.buildings.length, 'roof counts do not add up to the building count');
for (const [id, [kind, rise]] of Object.entries(models.roofs)) {
  check(byId.has(id), `roof for a building outside the model: ${id}`);
  check(['h', 'g', 'p'].includes(kind) && rise > 0 && rise <= 9, `implausible roof: ${id} ${kind} ${rise}`);
}
const glb = Buffer.from(models.buildings, 'base64');
check(glb.toString('latin1', 0, 4) === 'glTF', 'embedded buildings model is not a GLB');
check(digest(glb) === digest(read('dist/models/campus-buildings.glb')), 'embedded GLB differs from dist/models/campus-buildings.glb');
const glbJson = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
check((glbJson.extensionsRequired || []).every(e => ['EXT_meshopt_compression', 'KHR_mesh_quantization'].includes(e)), 'GLB requires an extension the bundled loader cannot decode');
check(/ODbL/.test(glbJson.asset.copyright || ''), 'GLB does not carry the OpenStreetMap / ODbL notice');
check(models.groundAO.startsWith('data:image/webp;base64,'), 'ground occlusion is not an inline WebP');
for (const f of ['dist/vendor/gltf-loader.min.js', 'dist/vendor/MESHOPTIMIZER-LICENSE.txt', 'dist/vendor/THREE-LICENSE.txt']) {
  check(read(f).length > 0, `missing ${f}`);
}
check(html.includes('window.THREE_ADDONS') && html.includes('window.CAMPUS_MODELS='), 'built HTML does not inline the Blender layer');

const readme = text('README.md');
const counts = { buildings: data.buildings.length, roads: data.roads.length, land: data.land.length, osmTrees: data.trees.length };
for (const [key, n] of Object.entries({ buildings: counts.buildings, roads: counts.roads, land: counts.land })) {
  check(readme.includes(`${n} `), `README does not state the ${key} count ${n}`);
}
check(readme.includes(`${landmarks.length} `), `README does not state the landmark count ${landmarks.length}`);
check(readme.includes(`${history.buildings.length} `), `README does not state the dated-building count ${history.buildings.length}`);
const heights = {};
for (const b of data.buildings) heights[b.heightBasis] = (heights[b.heightBasis] || 0) + 1;

console.log(JSON.stringify({ version, ...counts, heights, roofs: roofCounts, roofTriangles: models.triangles, landmarks: landmarks.length, datedBuildings: history.buildings.length, milestones: history.milestones.length, eras: history.eras.length, htmlBytes: entries[0][1].length, sha256: digest(entries[0][1]) }, null, 1));
if (failures.length) { console.error(`\n${failures.length} check(s) failed:\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('All static checks passed.');
