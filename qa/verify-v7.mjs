// Headless checks for v1.6.0: students and professors (Blender figures), house chimneys.
//   node qa/verify-v7.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const base = pathToFileURL(root + 'index.html').href;
const shots = root + 'qa/';
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH, args: (process.env.CHROMIUM_ARGS || '').split(' ').filter(Boolean) }
  : {};
const browser = await chromium.launch(launch);
const errors = [], failures = [];
const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) failures.push(msg); };
async function open(hash = '') {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  // Fixed quality: the software renderer is slow enough to trip the automatic step-down.
  await page.addInitScript(() => { try { localStorage.setItem('atlas-quality', 'high'); } catch (e) {} });
  await page.goto(base + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__atlas?.state.ready && window.__atlas.state.blender !== undefined, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return page;
}

let page = await open();
const info = await page.evaluate(() => { const a = window.__atlas, p = a.people; return { agents: p?.agents.length, students: p?.agents.filter(x => !x.prof).length, routes: p?.routes, vis: p?.group.visible, chimneys: a.models.counts.chimneys }; });
check(info.agents === 330 && info.students === 260, `330 figures loaded (260 students, 70 professors) on ${info.routes} footpaths`);
check(info.chimneys > 200, `${info.chimneys} house roofs carry a Blender chimney`);
check(info.vis === false, 'figures stay hidden in the default aerial view');
await page.close();

page = await open('#w=-204,-256,218');
await page.waitForTimeout(1500);
const s1 = await page.evaluate(() => window.__atlas.people.agents.slice(0, 40).map(a => [a.x, a.z]));
await page.waitForTimeout(1500);
const st = await page.evaluate(() => { const A = window.__atlas, P = A.people, act = P.agents.filter(a => a.x || a.z);
  const inB = act.filter(a => A.blocked(a.x, a.z, .25)).length, inO = act.filter(a => A.hitObstacle(a.x, a.z, .2)).length;
  let overlap = 0; for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) { const a = act[i], b = act[j]; if (Math.hypot(a.x - b.x, a.z - b.z) < .4 && a.hx * b.hx + a.hz * b.hz > .3) overlap++; }
  return { vis: P.group.visible, n: P.parts.head.count, inB, inO, overlap, pos: P.agents.slice(0, 40).map(a => [a.x, a.z]) }; });
check(st.vis && st.n === 330, `on foot every figure is shown (${st.n})`);
check(st.pos.some((p, i) => Math.hypot(p[0] - s1[i][0], p[1] - s1[i][1]) > .05), 'figures walk');
check(st.inB === 0 && st.inO === 0, `no figure inside a building (${st.inB}) or a tree trunk or lamp post (${st.inO})`);
check(st.overlap === 0, `no two figures walking the same way overlap (${st.overlap})`);
const night = await page.evaluate(() => { window.__atlas.setLight(22); return new Promise(r => setTimeout(() => r(window.__atlas.people.parts.head.count), 2500)); });
check(night > 50 && night < 150, `fewer people out at night (${night})`);
await page.evaluate(() => window.__atlas.setLight(14));
await page.evaluate(() => { const c = document.querySelector('#layerPeople'); c.checked = false; c.onchange(); });
await page.waitForTimeout(2000);
check(await page.evaluate(() => window.__atlas.people.group.visible === false), 'the figures layer can be switched off');
await page.close();

page = await open();
await page.evaluate(() => window.__atlas.tmOpen()); await page.waitForTimeout(300);
await page.evaluate(() => { window.__atlas.orbit.r = 100; }); await page.waitForTimeout(300);
check(await page.evaluate(() => window.__atlas.people.group.visible === false), 'no figures inside the time machine');
await page.close();

// Look: Blender tree crowns, a shadow box that follows the view, lit and dark windows at night.
page = await open();
await page.waitForFunction(() => window.__atlas.state.treeModels === 3, null, { timeout: 20000 }).catch(() => {});
const look = await page.evaluate(() => { const A = window.__atlas, C = A.crownMeshes; return { models: A.state.treeModels, conifers: C.conifer.count, round: C.round.count, oval: C.oval.count, far: A.renderer && window.__atlas.scene.children.find(o => o.isDirectionalLight)?.shadow.camera.right }; });
check(look.models === 3 && look.conifers > 50 && look.oval > 50 && look.round > 100, `Blender tree crowns: ${look.round} broad, ${look.oval} upright, ${look.conifers} conifers`);
await page.evaluate(() => { const o = window.__atlas.orbit; o.r = 150; }); await page.mouse.move(700, 450); await page.mouse.wheel(0, 1); await page.waitForTimeout(1500);
const near = await page.evaluate(() => window.__atlas.scene.children.find(o => o.isDirectionalLight).shadow.camera.right);
check(look.far > 600 && near < 200, `the shadow box tightens close up (${Math.round(look.far)} m → ${Math.round(near)} m half-width)`);
const win = await page.evaluate(() => { window.__atlas.setLight(21); const w = window.__atlas.windows, c = w.instanceColor.array; let lit = 0; for (let i = 0; i < w.count; i++) if (c[i * 3] > .5) lit++; return lit / w.count; });
check(win > .45 && win < .7, `at night ${Math.round(win * 100)}% of windows are lit, the rest dark`);
await page.close();

// A street-level view a few metres behind one of the figures.
page = await open('#w=-204,-256,218');
const at = await page.evaluate(() => { const a = window.__atlas.people.agents.filter(a => a.x)[5]; return [a.x - a.hx * 6 + a.hz * 1.5, a.z - a.hz * 6 - a.hx * 1.5, Math.atan2(a.hx, -a.hz) * 180 / Math.PI]; });
await page.close();
page = await open(`#w=${at[0].toFixed(1)},${at[1].toFixed(1)},${at[2].toFixed(0)}`);
await page.screenshot({ path: shots + 'v7-walk.png', timeout: 90000 }); // software rendering in walk mode can take ~30 s a frame
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('    ' + e));
await browser.close();
console.log(failures.length ? `${failures.length} check(s) failed` : 'all checks passed');
process.exit(failures.length ? 1 : 0);
