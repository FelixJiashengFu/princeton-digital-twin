// Before/after shots of the three sharpest road bends: node qa/compare-bends.mjs <html path> <output prefix>
import { chromium } from 'playwright';
const [html, prefix] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: process.env.CHROMIUM_ARGS.split(' ').filter(Boolean) });
const page = await browser.newPage({ viewport: { width: 900, height: 640 } });
await page.addInitScript(() => localStorage.setItem('atlas-quality','high'));
await page.goto('file://' + html);
await page.waitForFunction(() => window.__atlas?.state.ready && window.__atlas.traffic, null, { timeout: 60000 });
const spots = await page.evaluate(() => {
  const D = window.__atlas.data, inCore = (x, z) => x > -500 && x < 600 && z > -380 && z < 700, cands = [];
  for (const r of D.roads) { const major = ['primary','secondary','tertiary','residential'].includes(r.type), foot = r.type === 'footway';
    if (!major && !foot) continue;
    for (let i = 1; i < r.points.length - 1; i++) { const [a, b, c] = [r.points[i-1], r.points[i], r.points[i+1]];
      const t1 = Math.atan2(b[1]-a[1], b[0]-a[0]), t2 = Math.atan2(c[1]-b[1], c[0]-b[0]); let d = Math.abs(((t2 - t1 + Math.PI) % (2*Math.PI) + 2*Math.PI) % (2*Math.PI) - Math.PI);
      if (inCore(b[0], b[1]) && d > .25 && !window.__atlas.blocked(b[0], b[1], 8)) cands.push({ x: b[0], z: b[1], d, major }); } }
  cands.sort((p, q) => q.d - p.d); const pick = [];
  for (const want of [true, true, false]) { const c = cands.find(c => c.major === want && pick.every(p => Math.hypot(p.x - c.x, p.z - c.z) > 150)); if (c) pick.push(c); }
  return pick; });
console.log(JSON.stringify(spots.map(s => [Math.round(s.x), Math.round(s.z), +s.d.toFixed(2)])));
await page.evaluate(() => { document.querySelector('#layerTraffic').checked = false; document.querySelector('#layerPeople').checked = false; window.__atlas.setPhoto(true); });
for (const [i, s] of spots.entries()) {
  await page.evaluate(s => { const o = window.__atlas.orbit; o.x = s.x; o.z = s.z; o.r = s.major ? 70 : 40; o.phi = .55; o.theta = -.3; }, s);
  await page.evaluate(() => window.__atlas.setLight(14)); await page.waitForTimeout(3500);
  await page.screenshot({ path: `${prefix}-${i + 1}.png` });
}
await browser.close();
