// Headless checks for v1.9.0: road paint, grass and roof detail, sky through the day, clouds, countryside.
//   node qa/verify-v10.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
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
const m = await page.evaluate(() => { const A = window.__atlas, g = A.markings.geometry, c = g.attributes.color, p = g.attributes.position; let yellow = 0, white = 0; for (let i = 0; i < c.count; i++) { if (c.getX(i) > .6 && c.getZ(i) < .15) yellow++; if (c.getX(i) > .8 && c.getZ(i) > .75) white++; }
  const ys = new Set(); for (let i = 0; i < p.count; i += 3) ys.add(p.getY(i).toFixed(3)); let onIsland = 0; for (let i = 0; i < p.count; i += 6) { const x = p.getX(i), z = p.getZ(i); if (A.roadIslands.some(P => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const u = P[a], v = P[b]; if ((u[1] > z) !== (v[1] > z) && x < (v[0] - u[0]) * (z - u[1]) / (v[1] - u[1]) + u[0]) c = !c; } return c; }) && Math.abs(p.getY(i) - .205) < .001) onIsland++; }
  return { crossings: A.markings.userData.crossings, yellow, white, ys: [...ys].sort(), onIsland }; });
check(m.crossings > 100 && m.yellow > 1000 && m.white > 1000, `road paint: ${m.crossings} zebra crossings and yellow centre lines (${m.yellow} yellow, ${m.white} white vertices)`);
check(m.ys.join() === '0.205,0.250,0.260', `centre lines, crossing patches and stripes each sit on their own height (${m.ys.join(', ')})`);
check(m.onIsland === 0, `no centre line on a paved island (${m.onIsland})`);
const sky = await page.evaluate(() => { const A = window.__atlas, f = v => { const s = A.skyAt(v); return { bg: s.bg.getHexString(), sun: [s.sun.r, s.sun.g, s.sun.b], i: s.sunI }; }; return { dawn: f(6.6), noon: f(12), gold: f(18.2), sunset: f(19.1), night: f(21) }; });
check(sky.dawn.sun[0] - sky.dawn.sun[2] > sky.noon.sun[0] - sky.noon.sun[2] + .15 && sky.sunset.sun[0] - sky.sunset.sun[2] > .4, 'the sun is warmer at dawn and sunset than at noon');
check(new Set([sky.dawn.bg, sky.noon.bg, sky.gold.bg, sky.sunset.bg, sky.night.bg]).size === 5 && sky.noon.i > sky.gold.i && sky.gold.i > sky.night.i, `dawn, noon, golden hour, sunset and night each have their own sky (${[sky.dawn.bg, sky.noon.bg, sky.gold.bg, sky.sunset.bg, sky.night.bg].join(' ')})`);
const cl = await page.evaluate(async () => { const A = window.__atlas, out = { n: A.clouds.children.length, minY: Math.min(...A.clouds.children.map(c => c.position.y)), inner: A.clouds.children.filter(c => Math.hypot(c.position.x - 98, c.position.z - 195) < 1300).length };
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  A.setLight(12.01); await frame(); out.orbit = A.clouds.visible; A.setMode('top'); A.setLight(12.02); await frame(); out.top = A.clouds.visible; A.setMode('orbit'); document.querySelector('#layerClouds').click(); A.setLight(12.03); await frame(); out.off = A.clouds.visible; document.querySelector('#layerClouds').click(); A.setLight(12); return out; });
check(cl.n === 34 && cl.minY >= 500 && cl.inner === 0, `${cl.n} clouds, all above ${Math.round(cl.minY)} m and outside the campus so they never hang between camera and buildings`);
check(cl.orbit && !cl.top && !cl.off, 'clouds show in 3D, hide in the map view and when switched off');
const og = await page.evaluate(() => { let n = 0; window.__atlas.scene.traverse(o => { if (o.isMesh && o.geometry.type === 'ShapeGeometry' && o.geometry.boundingSphere === null) o.geometry.computeBoundingSphere(); if (o.isMesh && o.geometry.boundingSphere?.radius > 6000) n++; }); return n; });
check(og === 1, 'the countryside runs on past the mapped area to the haze');
await page.evaluate(() => { const A = window.__atlas; A.setPhoto(true); Object.assign(A.orbit, { x: -60, z: -330, r: 110, phi: .85, theta: -.3 }); A.setLight(14); });
await page.waitForTimeout(3000); await page.screenshot({ path: shots + 'v10-street.png' });
await page.close();
page = await open('#w=-204,-256,218');
await page.evaluate(() => { const A = window.__atlas; A.walk.pitch = .12; A.setPhoto(true); A.setLight(18.6); });
await page.waitForTimeout(3000); await page.screenshot({ path: shots + 'v10-walk-sunset.png', timeout: 90000 });
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('    ' + e));
await browser.close();
console.log(failures.length ? `${failures.length} check(s) failed` : 'all checks passed');
process.exit(failures.length ? 1 : 0);
