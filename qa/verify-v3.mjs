// Headless checks for v1.2.0: the Blender layer (roofs + baked ground occlusion)
// and the time-machine fix (windows, outlines, gables and the cupola of buildings
// that do not exist yet must not float in the air).
//   node qa/verify-v3.mjs
// Needs `npm i playwright`. Set CHROMIUM_PATH to use a specific Chromium build
// (for example in a sandbox where Playwright cannot download its own).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const file = pathToFileURL(root + 'index.html').href;
const shots = root + 'qa/';
const launch = process.env.CHROMIUM_PATH
  ? { executablePath: process.env.CHROMIUM_PATH, args: (process.env.CHROMIUM_ARGS || '').split(' ').filter(Boolean) }
  : {};
const browser = await chromium.launch(launch);
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [], warnings = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); if (m.type() === 'warning') warnings.push(m.text()); });
const failures = [];
const check = (ok, msg) => { console.log((ok ? '  ✓ ' : '  ✗ ') + msg); if (!ok) failures.push(msg); };

const t0 = Date.now();
await page.goto(file, { waitUntil: 'load' });
await page.waitForFunction(() => window.__atlas?.state.ready, null, { timeout: 60000 });
const readyMs = Date.now() - t0;
await page.waitForFunction(() => window.__atlas.state.blender !== undefined, null, { timeout: 60000 });
const blenderMs = Date.now() - t0;
await page.waitForTimeout(800);

// Count what is actually drawn for a set of building ids.
const probe = () => page.evaluate(() => {
  const a = window.__atlas, w = a.windows;
  const visibleWindows = new Set();
  const mat = new (a.camera.matrixWorld.constructor)();
  let shown = 0;
  for (let i = 0; i < w.count; i++) { w.getMatrixAt(i, mat); if (mat.elements[0] !== 0 || mat.elements[5] !== 0) shown++; }
  const decorVisible = {};
  for (const [id, list] of a.decor) decorVisible[id] = list.map(o => o.visible);
  return { windowsShown: shown, windowsTotal: w.count, edgeVerts: a.edges.geometry.attributes.position.count, decorVisible,
    blender: a.state.blender, year: a.state.year, timing: a.state.timing };
});

const gl = await page.evaluate(() => {
  const a = window.__atlas, g = a.renderer.getContext();
  let roofs = 0, plain = 0;
  for (const m of a.meshes.values()) { if (m.geometry === m.userData.blenderGeo) roofs++; else plain++; }
  return { programs: a.renderer.info.programs.length, lost: g.isContextLost(), roofs, plain,
    calls: a.renderer.info.render.calls, triangles: a.renderer.info.render.triangles,
    ao: !!document.querySelector('#layerAO') && a.state.blender };
});
console.log('load', { readyMs, blenderMs }, gl);
check(gl.programs > 0 && !gl.lost, `WebGL healthy (programs=${gl.programs})`);
check(gl.roofs === 953, `Blender geometry on all 953 buildings (got ${gl.roofs})`);
await page.screenshot({ path: shots + 'v3-home.png' });

// Historic core, close up.
await page.evaluate(() => { window.__atlas.select('27341267', true); });
await page.waitForTimeout(1600);
await page.screenshot({ path: shots + 'v3-nassau.png' });
const detail = await page.textContent('#detail .model-tag');
check(/屋顶：.*Blender 按平面生成的示意/.test(detail), 'detail panel says the roof is an illustrative Blender roof');

// Time machine at 1756: only Nassau Hall and Maclean House stand.
await page.evaluate(() => { window.__atlas.home(); });
await page.waitForTimeout(1200);
await page.evaluate(() => { window.__atlas.tmOpen(); window.__atlas.applyYear(1756); });
await page.waitForTimeout(900);
const y1756 = await probe();
console.log('1756', JSON.stringify(y1756));
const today = await page.evaluate(() => {
  const a = window.__atlas, built = Object.entries(a.history.years).filter(([, v]) => v.y <= 1756).map(([id]) => id);
  return { built };
});
check(y1756.windowsShown > 0 && y1756.windowsShown < 300, `1756: windows only on built buildings (${y1756.windowsShown} of ${y1756.windowsTotal})`);
check(y1756.edgeVerts < 400, `1756: outline edges only on built buildings (${y1756.edgeVerts} vertices)`);
check(y1756.decorVisible['40719672']?.every(v => !v) && y1756.decorVisible['27341319']?.every(v => !v), '1756: Blair Hall and Chapel gables hidden');
check(y1756.decorVisible['27341267']?.filter(Boolean).length === 3, '1756: Nassau Hall cupola shown');
const aoOff = await page.evaluate(() => [...document.querySelectorAll('canvas')].length && window.__atlas.state.timing);
check(aoOff, 'time machine is open');
await page.screenshot({ path: shots + 'v3-tm-1756.png' });

// Clicking where a future building stands must not select it (Firestone Library, 1948).
const picked = await page.evaluate(() => {
  const a = window.__atlas, b = a.data.buildings.find(x => x.id === '27341305');
  const v = new (a.camera.position.constructor)(b.center[0], b.height / 2, b.center[1]).project(a.camera);
  const r = document.querySelector('#scene').getBoundingClientRect();
  return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
});
await page.mouse.click(picked.x, picked.y);
await page.waitForTimeout(300);
const sel = await page.evaluate(() => window.__atlas.state.selected);
check(sel !== '27341305', `1756: clicking where Firestone (1948) will stand does not select it (selected=${sel})`);

await page.evaluate(() => window.__atlas.applyYear(1928));
await page.waitForTimeout(500);
const y1928 = await probe();
check(y1928.windowsShown > y1756.windowsShown, `1928: more windows as buildings appear (${y1928.windowsShown})`);
await page.screenshot({ path: shots + 'v3-tm-1928.png' });
await page.evaluate(() => window.__atlas.tmClose());
await page.waitForTimeout(500);
const closed = await probe();
check(closed.windowsShown === closed.windowsTotal, `after closing: every window back (${closed.windowsShown}/${closed.windowsTotal})`);

// Roofs off: plain extrusions and the original gables return.
await page.evaluate(() => { const c = document.querySelector('#layerRoofs'); c.checked = false; c.dispatchEvent(new Event('change')); });
await page.waitForTimeout(500);
const plain = await page.evaluate(() => {
  const a = window.__atlas; let n = 0; for (const m of a.meshes.values()) if (m.geometry === m.userData.plainGeo) n++;
  return { plain: n, gables: a.decor.get('40719672').map(o => o.visible) };
});
check(plain.plain === 953 && plain.gables.every(Boolean), 'roofs off: plain extrusions and gables back');
await page.screenshot({ path: shots + 'v3-roofs-off.png' });
await page.evaluate(() => { const c = document.querySelector('#layerRoofs'); c.checked = true; c.dispatchEvent(new Event('change')); });

// Night and the walk view still work on the new geometry.
await page.evaluate(() => window.__atlas.setLight(21));
await page.waitForTimeout(400);
await page.screenshot({ path: shots + 'v3-night.png' });
await page.evaluate(() => { window.__atlas.setLight(14); window.__atlas.select('27341319', true); });
await page.waitForTimeout(1300);
await page.evaluate(() => window.__atlas.setMode('walk'));
await page.waitForTimeout(900);
await page.screenshot({ path: shots + 'v3-walk-chapel.png' });
await page.evaluate(() => window.__atlas.setMode('orbit'));

const end = await page.evaluate(() => ({ programs: window.__atlas.renderer.info.programs.length, lost: window.__atlas.renderer.getContext().isContextLost() }));
check(!end.lost, 'WebGL context survived the run');
check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('   ', e));
if (warnings.length) console.log('warnings:', warnings.slice(0, 5));
await browser.close();
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nall checks passed');
