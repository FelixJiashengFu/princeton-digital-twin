// Headless checks for v1.7.0: new landmarks, adaptive quality, photo mode.
//   node qa/verify-v8.mjs        (set CHROMIUM_PATH / CHROMIUM_ARGS as for verify-v3.mjs)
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

// New sourced landmarks
let page = await open('#b=40718784');
const lm = await page.evaluate(() => { const A = window.__atlas; return { n: A.landmarks.length, ids: A.landmarks.map(l => l.id), title: document.querySelector('#detail h2')?.textContent, src: document.querySelector('#detail .detail-source')?.href }; });
check(lm.n === 35 && ['40718784', '1086611652', '141447465', '302942852'].every(id => lm.ids.includes(id)), `35 landmarks incl. 1879 Hall, Guyot Hall, Jones Hall, Forbes College (${lm.n})`);
check(lm.title === '1879 楼' && /paw\.princeton\.edu/.test(lm.src || ''), `a shared link opens 1879 Hall with its source (${lm.title})`);
await page.close();

// Quality: auto by default, steps down on a slow frame rate, manual levels apply
page = await open('', null);
let q = await page.evaluate(() => ({ pick: window.__atlas.quality.pick, level: window.__atlas.quality.level, sel: document.querySelector('#quality').value }));
check(q.pick === 'auto' && q.level === 'high' && q.sel === 'auto', `quality starts on auto at the high level (${q.pick}/${q.level})`);
q = await page.evaluate(() => { const A = window.__atlas; A.quality.frames = []; for (let i = 0; i < 90; i++) A.watchFrameRate(i * 55); return { level: A.quality.level, toast: document.querySelector('#toast')?.textContent }; });
check(q.level === 'balanced' && /自动调到/.test(q.toast || ''), `at about 18 frames a second auto steps down to balanced (${q.level})`);
q = await page.evaluate(() => { const A = window.__atlas; A.quality.frames = []; for (let i = 0; i < 90; i++) A.watchFrameRate(100000 + i * 16); return A.quality.level; });
check(q === 'balanced', 'a smooth frame rate leaves it there');
await page.close();
page = await open('#w=-204,-256,218', 'saver');
await page.waitForTimeout(2500);
q = await page.evaluate(() => { const A = window.__atlas; return { level: A.quality.level, ratio: A.renderer.getPixelRatio(), shadow: A.scene.children.find(o => o.isDirectionalLight).shadow.mapSize.x, heads: A.people?.parts.head.count, now: document.querySelector('#qualityNow').textContent }; });
check(q.level === 'saver' && q.ratio === 1 && q.shadow === 1024 && q.heads === 99 && q.now === '省电', `saver: pixel ratio ${q.ratio}, shadow map ${q.shadow}, ${q.heads} figures on foot`);
await page.evaluate(() => window.__atlas.setSeason('winter')); await page.waitForTimeout(300);
check(await page.evaluate(() => window.__atlas.weather.pts.geometry.drawRange.count) === Math.round(2600 * .35), 'saver draws fewer snowflakes');
check(await page.evaluate(() => localStorage.getItem('atlas-quality')) === 'saver', 'the choice is remembered in this browser');
await page.close();

// Photo mode
page = await open('#b=27341267');
await page.evaluate(() => window.__atlas.setPhoto(true)); await page.waitForTimeout(800);
const ph = await page.evaluate(() => { const v = document.querySelector('#viewport').getBoundingClientRect(), lab = document.querySelector('#labels'), bar = document.querySelector('#photoBar'); return { w: v.width, h: v.height, labels: getComputedStyle(lab).visibility, bar: !bar.hidden && getComputedStyle(bar).visibility }; });
check(ph.w === 1440 && ph.h === 900 && ph.labels === 'hidden' && ph.bar === 'visible', `photo mode fills the window and hides the interface (${ph.w}×${ph.h})`);
await page.screenshot({ path: shots + 'v8-photo-mode.png' });
const onTop = await page.evaluate(() => { const r = document.querySelector('#photoSave').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.id; });
check(onTop === 'photoSave', `the save button is on top where it is tapped (${onTop})`);
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.evaluate(() => document.querySelector('#photoSave').click())]);
const saved = await page.evaluate(() => window.__atlas.state.lastPhoto);
check(/^princeton-atlas-\d{4}-\d{2}-\d{2}\.png$/.test(dl.suggestedFilename()) && saved.bytes > 50000 && saved.w === 1440, `“保存图片” downloads ${dl.suggestedFilename()} (${Math.round(saved.bytes / 1024)} KB, ${saved.w}×${saved.h})`);
await dl.saveAs(shots + 'v8-saved-photo.png');
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
check(await page.evaluate(() => !document.body.classList.contains('photo-mode') && document.querySelector('#photoBar').hidden), 'Esc leaves photo mode');
await page.close();

check(errors.length === 0, `no console errors or page exceptions (${errors.length})`);
errors.forEach(e => console.log('    ' + e));
await browser.close();
console.log(failures.length ? `${failures.length} check(s) failed` : 'all checks passed');
process.exit(failures.length ? 1 : 0);
