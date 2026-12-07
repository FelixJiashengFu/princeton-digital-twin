// Static release checks for Princeton Atlas. Run from the repository root:
//   node qa/check.mjs
// Needs only Node 18+; it does not start a browser or a server.
import { readFileSync } from 'node:fs';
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
}
const app = text('source/app.js');
new vm.Script(app, { filename: 'source/app.js' }); // throws on a syntax error
const tour = JSON.parse(app.match(/const tourOrder=(\[[^\]]+\])/)[1].replace(/'/g, '"'));
check(tour.length === landmarks.length && tour.every(id => landmarks.some(l => l.id === id)), 'tour order and landmarks disagree');

const entries = ['index.html', 'all-in-one.html', 'dist/index.html'].map(p => [p, read(p)]);
const digest = b => createHash('sha256').update(b).digest('hex');
check(entries.every(([, b]) => digest(b) === digest(entries[0][1])), 'the three HTML entry points are not identical');
const html = entries[0][1].toString('utf8');
check(!html.includes('\r\n'), 'built HTML has CRLF line endings');
check(!/\/\*__|__VERSION__/.test(html), 'an unreplaced build marker remains');
check(html.includes(`v${version}`), 'built HTML does not show the version');
check(!/<script[^>]+\bsrc=/i.test(html), 'built HTML loads an external script');
check(!/<link[^>]+href="(?!data:)/i.test(html), 'built HTML links an external resource');
check(!/\bfetch\(|XMLHttpRequest|import\(/.test(app), 'app.js makes a network request');

const readme = text('README.md');
const counts = { buildings: data.buildings.length, roads: data.roads.length, land: data.land.length, osmTrees: data.trees.length };
for (const [key, n] of Object.entries({ buildings: counts.buildings, roads: counts.roads, land: counts.land })) {
  check(readme.includes(`${n} `), `README does not state the ${key} count ${n}`);
}
const heights = {};
for (const b of data.buildings) heights[b.heightBasis] = (heights[b.heightBasis] || 0) + 1;

console.log(JSON.stringify({ version, ...counts, heights, landmarks: landmarks.length, htmlBytes: entries[0][1].length, sha256: digest(entries[0][1]) }, null, 1));
if (failures.length) { console.error(`\n${failures.length} check(s) failed:\n- ${failures.join('\n- ')}`); process.exit(1); }
console.log('All static checks passed.');
