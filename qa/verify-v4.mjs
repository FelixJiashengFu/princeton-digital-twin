// Headless checks for v1.3.0: shareable links (#b= building, #y= year, #w= position on
// foot), the address bar following the view, the nearby-landmark card, sprint and sky.
//   node qa/verify-v4.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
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
async function open(hash = '', viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  // Fixed quality: the software renderer is slow enough to trip the automatic step-down.
  await page.addInitScript(() => { try { localStorage.setItem('atlas-quality', 'high'); } catch (e) {} });
  await page.goto(base + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__atlas?.state.ready, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return page;
}
const st = page => page.evaluate(() => { const a = window.__atlas; return { sel: a.state.selected, timing: a.state.timing, year: a.state.year, mode: a.state.mode, hash: location.hash, nearby: a.state.nearby, sky: a.sky?.visible, fogFar: a.camera && document.querySelector('#nearby').hidden, detail: !document.querySelector('#detail').hidden }; });

// 1. A building link opens that building.
let page = await open('#b=27341319');
let s = await st(page);
check(s.sel === '27341319' && s.detail, `#b=27341319 opens the University Chapel (selected=${s.sel})`);
await page.click('#detailShare');
await page.waitForTimeout(300);
check(/已复制这栋楼的链接|复制失败/.test(await page.textContent('#toast')), 'detail panel has a working copy-link button');
check(await page.evaluate(() => window.__atlas.linkFor({ b: '27341319' }).endsWith('#b=27341319')), 'copied link ends with #b=<id>');
await page.close();

// 2. A year link opens the time machine; the address bar follows the slider.
page = await open('#y=1897&b=40719672');
s = await st(page);
check(s.timing && s.year === 1897 && s.sel === '40719672', `#y=1897&b=40719672 opens the time machine at 1897 on Blair Hall (${s.year}, ${s.sel})`);
await page.evaluate(() => window.__atlas.applyYear(1968));
s = await st(page);
check(/y=1968/.test(s.hash) && /b=40719672/.test(s.hash), `address bar follows the year (${s.hash})`);
await page.screenshot({ path: shots + 'v4-link-1897.png' });
await page.evaluate(() => { window.__atlas.tmClose(); });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
s = await st(page);
check(!/y=/.test(s.hash), `closing the time machine drops the year from the address (${s.hash || 'empty'})`);
await page.close();

// 3. Out-of-range or unknown values are ignored safely.
page = await open('#y=1500&b=nope');
s = await st(page);
check(!s.timing && s.sel === null, 'invalid #y / #b are ignored');
await page.close();

// 4. On foot: sky, nearby card, sprint, position link.
page = await open('#b=27341267');
await page.evaluate(() => window.__atlas.setMode('walk'));
await page.waitForTimeout(900);
s = await st(page);
check(s.mode === 'walk' && s.sky === true, 'sky dome shows on foot');
const near = await page.evaluate(id => { const l = window.__atlas.landmarks.find(x => x.id === id); return l ? l.zh : null; }, s.nearby);
check(!!near, `walking from Nassau Hall shows the nearest landmark's card (${near})`);
check(near && (await page.textContent('#nearby')).includes(near), 'nearby card names that landmark');
await page.screenshot({ path: shots + 'v4-walk-nearby.png' });
const w = await page.evaluate(() => window.__atlas.walkParam());
// Movement per frame is capped, so distance depends on the frame rate of software WebGL;
// check the speed factor itself instead of metres walked.
await page.locator('#scene').focus();
const f0 = await page.evaluate(() => window.__atlas.sprint);
await page.keyboard.down('Shift');
const f1 = await page.evaluate(() => window.__atlas.sprint);
await page.keyboard.up('Shift');
await page.click('#walkRun');
const f2 = await page.evaluate(() => window.__atlas.sprint);
await page.click('#walkRun');
check(f0 === 1 && f1 === 2.2 && f2 === 2.2, `Shift and the ⇧ button sprint at 2.2× (${f0}, ${f1}, ${f2})`);
await page.evaluate(() => window.__atlas.setMode('orbit'));
await page.waitForTimeout(300);
s = await st(page);
// Since v1.6.0 the sky dome is part of every view; the nearby card is still for walking only.
check(s.nearby === null, 'the nearby card goes away off foot');
await page.close();

page = await open('#w=' + w);
s = await st(page);
const pos = await page.evaluate(() => window.__atlas.walkParam());
check(s.mode === 'walk' && pos.split(',').slice(0, 2).join() === w.split(',').slice(0, 2).join(), `#w=${w} drops you at the same spot (${pos})`);
await page.close();

// 5. Details: three new landmarks in the tour, street lamps, minimap teleport.
page = await open();
const d = await page.evaluate(() => { const a = window.__atlas; return { landmarks: a.landmarks.length, ids: a.landmarks.map(l => l.id), lamps: a.lamps.userData.count, visible: a.lamps.visible }; });
check(d.landmarks >= 31 && ['141233380', '141297741', '59268019'].every(id => d.ids.includes(id)), `landmarks incl. Henry House, Holder Hall, Baker Rink (${d.landmarks})`);
check(d.lamps > 100 && d.visible, `street lamps placed along footpaths (${d.lamps})`);
await page.evaluate(() => window.__atlas.setLight(21));
const night = await page.evaluate(() => window.__atlas.lamps.userData.pool.visible);
await page.evaluate(() => window.__atlas.setLight(14));
const day = await page.evaluate(() => window.__atlas.lamps.userData.pool.visible);
check(night && !day, 'light pools only at night');
await page.evaluate(() => { window.__atlas.tmOpen(); window.__atlas.applyYear(1800); });
check(await page.evaluate(() => !window.__atlas.lamps.visible), 'lamps hidden in the time machine');
await page.evaluate(() => { window.__atlas.tmClose(); window.__atlas.select('27341267', false); window.__atlas.setMode('walk'); });
await page.waitForTimeout(500);
const tp = await page.evaluate(() => { const a = window.__atlas, c = document.querySelector('#miniMap'), r = c.getBoundingClientRect(), [x0, z0, x1, z1] = a.data.bounds;
  // aim at an open spot: Cannon Green, just north of the Chapel; fall back to a scan for free ground
  let target = null; for (let dx = 0; dx < 200 && !target; dx += 7) for (let dz = 0; dz < 200 && !target; dz += 7) { const x = -100 + dx, z = -150 + dz; if (!a.blocked(x, z, 2)) target = [x, z]; }
  return { x: r.left + (target[0] - x0) / (x1 - x0) * r.width, y: r.top + (target[1] - z0) / (z1 - z0) * r.height, target }; });
await page.mouse.click(tp.x, tp.y);
await page.waitForTimeout(300);
const after = await page.evaluate(() => [window.__atlas.walk.x, window.__atlas.walk.z]);
check(Math.hypot(after[0] - tp.target[0], after[1] - tp.target[1]) < 20, `minimap click teleports on foot, within one minimap pixel (~16 m) (${after.map(v => v.toFixed(0))} vs ${tp.target})`);
await page.evaluate(() => window.__atlas.setLight(21));
await page.waitForTimeout(400);
await page.screenshot({ path: shots + 'v4-night-walk.png' });
await page.close();

// 6. Phone layout with the nearby card and walk buttons.
page = await open('#w=' + w, { width: 390, height: 844 });
const overflow = await page.evaluate(() => { const r = document.querySelector('#nearby').getBoundingClientRect(); return { left: r.left, right: r.right, vw: innerWidth, hidden: document.querySelector('#nearby').hidden }; });
check(!overflow.hidden && overflow.left >= 0 && overflow.right <= overflow.vw, `390 px: nearby card fits (${overflow.left.toFixed(0)}–${overflow.right.toFixed(0)})`);
await page.screenshot({ path: shots + 'v4-mobile-walk.png' });
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('   ', e));
await browser.close();
if (failures.length) { console.error(`\n${failures.length} check(s) failed`); process.exit(1); }
console.log('\nall checks passed');
