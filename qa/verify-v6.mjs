// Headless checks for v1.5.0: seasonal weather, labels that give way, wall detail.
//   node qa/verify-v6.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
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
// Labels: the visible ones never overlap.
const overlaps = page => page.evaluate(() => {
  const r = [...document.querySelectorAll('.map-label')].filter(e => !e.hidden).map(e => e.getBoundingClientRect());
  let n = 0; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const a = r[i], b = r[j]; if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) n++; }
  return { shown: r.length, n };
});
let o = await overlaps(page);
check(o.shown >= 5 && o.n === 0, `home view: ${o.shown} landmark labels shown, ${o.n} overlapping`);
await page.evaluate(() => { const a = window.__atlas; a.orbit.r = 1300; a.orbit.phi = .55; });
await page.mouse.move(700, 450); await page.mouse.wheel(0, 1); await page.waitForTimeout(800);
o = await overlaps(page);
check(o.n === 0, `zoomed out: ${o.shown} labels shown, ${o.n} overlapping`);
await page.close();

page = await open();
check(await page.evaluate(() => window.__atlas.weather === null), 'summer has no weather particles');
const wall = await page.evaluate(() => { const m = window.__atlas.meshes.get('27341267'); return { top: m.material[1].userData.top, key: m.material[1].customProgramCacheKey() }; });
check(wall.key === 'wallDetail' && wall.top > 3, `walls carry plinth and cornice detail (Nassau Hall eaves at ${wall.top} m)`);
const titleBefore = await page.evaluate(() => getComputedStyle(document.querySelector('.map-title')).opacity);
await page.mouse.move(800, 500); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(1200);
const titleAfter = await page.evaluate(() => getComputedStyle(document.querySelector('.map-title')).opacity);
check(+titleBefore > .5 && titleAfter === '0', 'the big map title fades once the map is touched');
await page.evaluate(() => window.__atlas.select('27341267', true)); await page.waitForTimeout(2500);
await page.screenshot({ path: shots + 'v6-detail.png' });

for (const [sea, n] of [['winter', 2600], ['autumn', 900], ['spring', 1000]]) {
  await page.evaluate(s => window.__atlas.setSeason(s), sea); await page.waitForTimeout(600);
  const a = await page.evaluate(() => { const w = window.__atlas.weather; return { n: w?.pts.geometry.attributes.position.count, vis: w?.pts.visible, y: w && [...w.pts.geometry.attributes.position.array.slice(0, 30)] }; });
  await page.waitForTimeout(700);
  const b = await page.evaluate(() => [...window.__atlas.weather.pts.geometry.attributes.position.array.slice(0, 30)]);
  check(a.n === n && a.vis && a.y.some((v, i) => Math.abs(v - b[i]) > .01), `${sea}: ${a.n} particles, visible and moving`);
}
await page.evaluate(() => window.__atlas.setSeason('winter')); await page.evaluate(() => window.__atlas.home?.()); await page.waitForTimeout(2500);
await page.screenshot({ path: shots + 'v6-winter.png' });
await page.uncheck('#layerWeather', { force: true }).catch(() => page.evaluate(() => { const c = document.querySelector('#layerWeather'); c.checked = false; c.onchange(); }));
check(await page.evaluate(() => window.__atlas.weather.pts.visible === false), 'the weather layer can be switched off');
await page.evaluate(() => { const c = document.querySelector('#layerWeather'); c.checked = true; c.onchange(); });
await page.evaluate(() => window.__atlas.tmOpen()); await page.waitForTimeout(500);
check(await page.evaluate(() => window.__atlas.weather.pts.visible === false), 'weather is hidden inside the time machine');
await page.evaluate(() => window.__atlas.tmClose()); await page.close();

page = await open('#s=autumn&w=-204,-256,218');
await page.waitForTimeout(2000);
check(await page.evaluate(() => window.__atlas.state.mode === 'walk' && window.__atlas.weather.pts.material.size < 1), 'on foot the leaves are leaf-sized');
await page.screenshot({ path: shots + 'v6-autumn-walk.png' });
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('    ' + e));
await browser.close();
console.log(failures.length ? `${failures.length} check(s) failed` : 'all checks passed');
process.exit(failures.length ? 1 : 0);
