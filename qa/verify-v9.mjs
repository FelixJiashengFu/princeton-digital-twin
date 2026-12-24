// Headless checks for v1.8.0: traffic, benches, time-lapse, guided walk.
//   node qa/verify-v9.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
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
async function open(hash = '', quality = 'high') {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  // Fixed quality: the software renderer is slow enough to trip the automatic step-down.
  await page.addInitScript(q => { try { q ? localStorage.setItem('atlas-quality', q) : localStorage.removeItem('atlas-quality'); } catch (e) {} }, quality);
  await page.goto(base + hash, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__atlas?.state.ready && window.__atlas.state.blender !== undefined, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return page;
}

let page = await open();
const T0 = await page.evaluate(() => { const T = window.__atlas.traffic; return { cars: T.cars.length, bikes: T.bikes.length, benches: T.benches.length, vis: T.group.visible, benchVis: T.benchGroup.visible }; });
check(T0.cars === 64 && T0.bikes === 30 && T0.benches > 100, `${T0.cars} cars, ${T0.bikes} bicycles and ${T0.benches} benches`);
const benchBad = await page.evaluate(() => { const A = window.__atlas; return A.traffic.benches.filter(b => A.blocked(b.x, b.z, .6)).length; });
check(benchBad === 0, `no bench inside or against a building (${benchBad})`);
await page.evaluate(() => { const T = window.__atlas.traffic, c = T.roads[0].pts[0], o = window.__atlas.orbit; o.x = c[0]; o.z = c[1]; o.r = 160; o.phi = .9; });
await page.mouse.move(700, 450); await page.mouse.wheel(0, 1); await page.waitForTimeout(2500);
const a = await page.evaluate(() => window.__atlas.traffic.cars.slice(0, 10).map(c => [c.x, c.z]));
await page.waitForTimeout(2500);
const b = await page.evaluate(() => { const A = window.__atlas, T = A.traffic; const act = T.cars.filter(c => c.x || c.z); let pairs = 0; for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) { const p = act[i], q = act[j]; if (Math.hypot(p.x - q.x, p.z - q.z) < 2.5 && p.hx * q.hx + p.hz * q.hz > .2) pairs++; } return { vis: T.group.visible, benchVis: T.benchGroup.visible, pos: T.cars.slice(0, 10).map(c => [c.x, c.z]), inB: act.filter(c => A.blocked(c.x, c.z, 0)).length, pairs, bikes: T.P.bike.count }; });
check(!T0.vis && b.vis && b.benchVis, 'traffic shows up close and is hidden from the default aerial view');
check(b.pos.some((p, i) => Math.hypot(p[0] - a[i][0], p[1] - a[i][1]) > .05), 'cars drive');
check(b.inB === 0 && b.pairs === 0, `no car inside a building (${b.inB}) or overlapping another going the same way (${b.pairs})`);
await page.screenshot({ path: shots + 'v9-traffic-day.png' });
const lights = await page.evaluate(() => { const T = window.__atlas.traffic, day = T.headMat.emissive.getHex(); window.__atlas.setLight(21); return { day, night: T.headMat.emissive.getHex(), tail: T.tailMat.emissive.getHex() }; });
check(lights.day === 0 && lights.night > 0 && lights.tail > 0, 'head and tail lights come on at night');
await page.waitForTimeout(2000); await page.screenshot({ path: shots + 'v9-traffic-night.png' });
await page.evaluate(() => window.__atlas.setLight(14));
// time-lapse
await page.evaluate(() => window.__atlas.setTimelapse(true));
const t1 = await page.evaluate(() => window.__atlas.state.time); await page.waitForTimeout(3000);
const t2 = await page.evaluate(() => ({ t: window.__atlas.state.time, out: document.querySelector('#timeOutput').textContent, pressed: document.querySelector('#timePlay').getAttribute('aria-pressed') }));
check(t2.t > t1 && t2.pressed === 'true' && /^14:\d\d$/.test(t2.out), `time-lapse moves the clock (${t1} → ${t2.t.toFixed(2)}, shown ${t2.out})`);
await page.evaluate(() => { const r = document.querySelector('#timeRange'); r.value = 10; r.oninput({ target: r }); });
check(await page.evaluate(() => !window.__atlas.timelapse && window.__atlas.state.time === 10), 'moving the slider stops the time-lapse');
await page.evaluate(() => { const A = window.__atlas; A.setLight(21.9); A.setTimelapse(true); for (let i = 0; i < 10; i++) A.stepTimelapse(.06); });
check(await page.evaluate(() => window.__atlas.state.time < 9), 'after 22:00 it starts again at 06:00');
await page.evaluate(() => window.__atlas.setTimelapse(false));
await page.close();

// guided walk
page = await open('#w=-204,-256,218');
await page.evaluate(() => window.__atlas.startGuide()); await page.waitForTimeout(500);
const g = await page.evaluate(() => { const A = window.__atlas, G = A.guide; return { target: A.landmarks[G.target].zh, n: G.path.length, dist: G.dist, inside: G.path.filter(p => A.blocked(p[0], p[1], 0)).length, close: G.path.filter(p => A.blocked(p[0], p[1], .5)).length, pressed: document.querySelector('#walkAuto').getAttribute('aria-pressed'), toast: document.querySelector('#toast').textContent }; });
check(g.n > 2 && g.dist > 40 && g.pressed === 'true' && g.toast.includes(g.target), `guided walk heads for ${g.target}, ${Math.round(g.dist)} m along the paths`);
check(g.inside === 0 && g.close <= Math.ceil(g.n * .2), `the guided route stays out of buildings (${g.inside} inside, ${g.close} of ${g.n} points within 0.5 m of a wall)`);
const arrive = await page.evaluate(() => { const A = window.__atlas; let n = 0; while (A.guide && A.guide.pause <= 0 && n < 5000) { A.stepGuide(.1); n++; } return { steps: n, toast: document.querySelector('#toast').textContent, seen: A.guide?.seen.size, mode: A.state.mode }; });
check(arrive.seen === 1 && /^到达：/.test(arrive.toast) && arrive.mode === 'walk', `it arrives and stops a moment (${arrive.toast})`);
const next = await page.evaluate(() => { const A = window.__atlas; for (let i = 0; i < 60; i++) A.stepGuide(.1); return A.guide && A.landmarks[A.guide.target].zh; });
check(!!next && next !== g.target, `then it sets off for the next landmark (${next})`);
await page.screenshot({ path: shots + 'v9-guided-walk.png' });
await page.keyboard.down('w'); const handed = await page.waitForFunction(() => window.__atlas.guide === null, null, { timeout: 15000 }).then(() => true, () => false); await page.keyboard.up('w');
check(handed && await page.evaluate(() => document.querySelector('#walkAuto').getAttribute('aria-pressed') === 'false'), 'pressing a movement key hands control back');
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('    ' + e));
await browser.close();
console.log(failures.length ? `${failures.length} check(s) failed` : 'all checks passed');
process.exit(failures.length ? 1 : 0);
