import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const file = pathToFileURL(root + 'index.html').href;
const shots = root + 'qa/';

// Launch with default flags. Earlier revisions forced `--use-gl=swiftshader`, which
// fails to compile the shadow depth shaders (programs: 0) and reports three
// VALIDATE_STATUS errors that never occur when a user opens the file normally.
// Default flags reproduce the real "double-click the file" path.
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: (process.env.CHROMIUM_ARGS || '').split(' ').filter(Boolean) } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });

await page.goto(file, { waitUntil: 'load' });
await page.waitForFunction(() => window.__atlas && window.__atlas.state.ready, null, { timeout: 60000 });
await page.waitForTimeout(1200);

const info = await page.evaluate(() => {
  const a = window.__atlas;
  const gl = a.renderer.getContext();
  return {
    ready: a.state.ready,
    buildings: a.data.buildings.length,
    landmarks: a.landmarks.length,
    withStory: a.landmarks.filter(l => l.story).length,
    yeared: Object.keys(a.history.years).length,
    milestones: a.history.milestones.length,
    eras: a.history.eras.length,
    listRows: document.querySelectorAll('#buildingList button').length,
    resultCount: document.querySelector('#resultCount').textContent,
    landmarkCount: document.querySelector('#landmarkCount').textContent,
    yearedCount: document.querySelector('#yearedCount').textContent,
    eraLegend: document.querySelectorAll('#eraLegend span').length,
    tmTicks: document.querySelectorAll('#tmTicks i').length,
    // WebGL health: shaders must compile and the context must survive.
    programs: a.renderer.info.programs.length,
    contextLost: gl.isContextLost(),
    shadowsOn: a.renderer.shadowMap.enabled,
  };
});
console.log('基础信息:', JSON.stringify(info, null, 1));
// Guard against a regression in the launch configuration: a run that compiles no
// shader at all is reporting the environment, not the product.
if (info.programs === 0 || info.contextLost) {
  console.error(`\nWebGL 异常: programs=${info.programs} contextLost=${info.contextLost} —— 检查启动参数，勿把环境问题记为产品缺陷`);
  await browser.close();
  process.exit(1);
}
await page.screenshot({ path: shots + 'v2-home.png' });

// 打开时光机并停在 1756 年
await page.click('#tmOpen');
await page.waitForTimeout(400);
await page.evaluate(() => window.__atlas.applyYear(1756));
await page.waitForTimeout(700);
const y1756 = await page.evaluate(() => ({
  year: document.querySelector('#tmYear').textContent,
  era: document.querySelector('#tmEra').textContent,
  count: document.querySelector('#tmCount').textContent,
  story: document.querySelector('#tmStory').textContent.slice(0, 60),
  visible: [...document.querySelectorAll('#scene')].length,
  builtMeshes: window.__atlas.state.timing,
}));
console.log('1756 年:', JSON.stringify(y1756, null, 1));
await page.screenshot({ path: shots + 'v2-tm-1756.png' });

// 1897 年
await page.evaluate(() => window.__atlas.applyYear(1897));
await page.waitForTimeout(700);
await page.screenshot({ path: shots + 'v2-tm-1897.png' });

// 1968 年
await page.evaluate(() => window.__atlas.applyYear(1968));
await page.waitForTimeout(700);
const y1968 = await page.evaluate(() => ({
  year: document.querySelector('#tmYear').textContent,
  era: document.querySelector('#tmEra').textContent,
  count: document.querySelector('#tmCount').textContent,
}));
console.log('1968 年:', JSON.stringify(y1968, null, 1));
await page.screenshot({ path: shots + 'v2-tm-1968.png' });

// 2026 今日
await page.evaluate(() => window.__atlas.applyYear(2026));
await page.waitForTimeout(700);
await page.screenshot({ path: shots + 'v2-tm-2026.png' });

// 关闭时光机，测试年代配色图层
await page.click('#tmClose');
await page.waitForTimeout(300);
await page.click('#layersBtn');
await page.click('#layerEra');
await page.waitForTimeout(700);
const eraOn = await page.evaluate(() => ({
  legendHidden: document.querySelector('#eraLegend').hidden,
  legendItems: document.querySelectorAll('#eraLegend span').length,
}));
console.log('年代配色:', JSON.stringify(eraOn, null, 1));
await page.screenshot({ path: shots + 'v2-era.png' });

// 点一个地标看详情
await page.click('#layersBtn');
await page.click('#buildingList button');
await page.waitForTimeout(900);
const detail = await page.evaluate(() => ({
  title: document.querySelector('#detail h2')?.textContent,
  hasStory: !!document.querySelector('.detail-story'),
  storyLen: document.querySelector('.detail-story')?.textContent.length || 0,
  hasArch: !!document.querySelector('.detail-arch'),
  arch: document.querySelector('.detail-arch')?.textContent,
  badge: document.querySelector('.detail-year-badge')?.textContent,
  year: document.querySelector('.detail-facts strong')?.textContent,
}));
console.log('详情面板:', JSON.stringify(detail, null, 1));
await page.screenshot({ path: shots + 'v2-detail.png' });

// 导览
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await page.click('#tourStart');
await page.waitForTimeout(1200);
const tour = await page.evaluate(() => ({
  step: document.querySelector('#tourStep').textContent,
  name: document.querySelector('#tourName').textContent,
  progress: document.querySelectorAll('#tourProgress span').length,
}));
console.log('导览:', JSON.stringify(tour, null, 1));
await page.screenshot({ path: shots + 'v2-tour.png' });

console.log('\n错误数:', errors.length);
if (errors.length) console.log(errors.slice(0, 10).join('\n'));
await browser.close();
// Fail the run on any console error or page exception, so a broken build cannot
// pass silently.
if (errors.length) process.exit(1);
