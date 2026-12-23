import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const file = pathToFileURL(root + 'index.html').href;
// Default flags: see the note in verify-v2.mjs about the shadow shader errors
// that the old `--use-gl=swiftshader` configuration produced.
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: (process.env.CHROMIUM_ARGS || '').split(' ').filter(Boolean) } : {});

for (const [name, w, h] of [['390', 390, 844], ['320', 320, 640]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  await page.goto(file, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__atlas && window.__atlas.state.ready, null, { timeout: 60000 });
  await page.waitForTimeout(900);

  // 从侧栏入口打开时光机：面板应自动收起侧栏，不被遮挡
  await page.click('#sidebarToggle');
  await page.waitForTimeout(350);
  await page.click('#tmOpen');
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__atlas.applyYear(1907));
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const tm = document.querySelector('#timeMachine').getBoundingClientRect();
    return {
      tmLeft: Math.round(tm.left), tmRight: Math.round(tm.right), tmBottom: Math.round(tm.bottom),
      vw: innerWidth, vh: innerHeight,
      overflowX: tm.left < 0 || tm.right > innerWidth,
      overflowY: tm.bottom > innerHeight,
      sidebarOpen: document.querySelector('#sidebar').classList.contains('open'),
      year: document.querySelector('#tmYear').textContent,
      count: document.querySelector('#tmCount').textContent,
    };
  });
  console.log(`[${name}px]`, JSON.stringify(m), 'pageErrors:', errors.length);
  await page.screenshot({ path: root + `qa/v2-mobile-${name}.png` });
  await page.close();
}
await browser.close();
