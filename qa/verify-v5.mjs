// Headless checks for v1.4.0: colour palette and seasons.
//   node qa/verify-v5.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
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
// Mean saturation of the rendered 3D view, from the canvas pixels (HSV saturation, 0–1).
const saturation = page => page.evaluate(() => {
  const c = document.querySelector('#scene'), g = document.createElement('canvas'); g.width = 240; g.height = 150;
  const x = g.getContext('2d'); x.drawImage(c, 0, 0, 240, 150); const d = x.getImageData(0, 0, 240, 150).data; let s = 0;
  for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); s += mx ? (mx - mn) / mx : 0; }
  return s / (d.length / 4);
});

let page = await open();
const pal = await page.evaluate(() => { const a = window.__atlas, cols = new Set(); for (const m of a.meshes.values()) cols.add(m.userData.colors[1]); return { distinctWalls: cols.size, henry: a.meshes.get('141233380').userData.colors[1].toString(16), season: a.state.season }; });
check(pal.distinctWalls >= 15, `buildings use a varied palette (${pal.distinctWalls} wall colours)`);
// v2.1 corrects the old assumed red brick after checking the light yellow
// cladding and two sash levels in the Princeton Admission photograph.
// https://admission.princeton.edu/blogs/scoop-getting-scoop-0
check(pal.henry === 'e1bd71', 'Joseph Henry House has the photographed yellow finish');
const house = await page.evaluate(() => {
  const s=window.__atlas.exterior.specs.get('141233380');
  return {family:s.family,rows:s.rows,upper:s.entry.panes.filter(p=>p.floor===1).length};
});
check(house.family==='siding' && house.rows===2 && house.upper===5,
  'Henry House has two levels, with five windows above the portico '+JSON.stringify(house));
check(pal.season === 'summer', 'default season is summer');
const satSummer = await saturation(page);
await page.screenshot({ path: shots + 'v5-summer.png' });
for (const sea of ['spring', 'autumn', 'winter']) {
  await page.click(`[data-season="${sea}"]`, { force: true }).catch(async () => { await page.evaluate(s => window.__atlas.setSeason(s), sea); });
  await page.waitForTimeout(500);
  const st = await page.evaluate(() => ({ season: window.__atlas.state.season, hash: location.hash }));
  check(st.season === sea && st.hash.includes('s=' + sea), `${sea}: season set and in the link (${st.hash})`);
  await page.screenshot({ path: shots + `v5-${sea}.png` });
}
const roofWinter = await page.evaluate(() => window.__atlas.meshes.get('27341267').material[0].color.getHexString());
check(parseInt(roofWinter.slice(0, 2), 16) > 0xc0, `winter whitens roofs (Nassau roof #${roofWinter})`);
await page.evaluate(() => window.__atlas.setSeason('summer'));
await page.waitForTimeout(300);
check(!(await page.evaluate(() => location.hash)).includes('s='), 'summer is the default and leaves the link clean');
console.log('  mean saturation of the 3D view (summer):', satSummer.toFixed(3));
await page.close();

page = await open('#s=autumn&b=27341319');
const a = await page.evaluate(() => ({ season: window.__atlas.state.season, sel: window.__atlas.state.selected }));
check(a.season === 'autumn' && a.sel === '27341319', '#s=autumn&b=… opens autumn on the Chapel');
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('   ', e));
await browser.close();
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nall checks passed');
