// Run from the repository root with Playwright and Chromium installed:
//   node tests/browse.cjs
// Optionally set CHROME_PATH to a Chromium executable.
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { data } = require('../data/records.json');
const { stages, featured } = require('../src/selection.json');

const root = path.resolve(__dirname, '..');
const home = pathToFileURL(path.join(root, 'index.html')).href;
const workbook = path.join(root, 'data', 'ai-evolution-atlas.xlsx');

async function checkWidth(page) {
  const overflow = await page.evaluate(() =>
    Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) - innerWidth
  );
  assert(overflow <= 0, `页面横向溢出 ${overflow}px`);
}

async function checkAtlas(page) {
  const nodes = page.locator('#atlas button.node');
  const stageButtons = page.locator('#atlas .stage');
  const events = stages.flatMap(stage => stage.events);
  const title = page.locator('#focusTitle');
  const source = page.locator('#source');
  const active = () => nodes.evaluateAll(items => items
    .map((item, i) => item.getAttribute('aria-pressed') === 'true' ? i : -1)
    .filter(i => i !== -1));

  assert.equal(await nodes.count(), events.length);
  assert.equal(await stageButtons.count(), stages.length);
  assert.equal((await active()).length, 1);
  const positions = new Set();
  for (const stage of await stageButtons.all()) {
    await stage.click();
    const pressed = await active();
    assert.equal(pressed.length, 1);
    positions.add(pressed[0]);
  }
  assert.equal(positions.size, stages.length, '每个阶段应定位到不同节点');

  for (const [i, button] of (await nodes.all()).entries()) {
    const [date, product, label] = events[i];
    const row = data.find(x => x.date === date && x.product === product);
    await button.click();
    assert.deepEqual(await active(), [i]);
    assert((await title.innerText()).includes(label), `没有显示 ${label} 的标题`);
    assert.equal(await source.getAttribute('href'), row.url, label);
    await checkWidth(page);
  }
  await page.click('#prev');
  assert.deepEqual(await active(), [events.length - 2]);
  await page.click('#next');
  assert.deepEqual(await active(), [events.length - 1]);
  const url = await source.getAttribute('href');
  await page.click('#openRecord');
  const opened = page.locator('#list details[open]');
  await opened.waitFor({ state: 'visible' });
  assert.equal(await opened.locator('a').getAttribute('href'), url);
  await checkWidth(page);
}

async function checkArchive(page) {
  const records = page.locator('#list details');
  assert.equal(await records.count(), featured.length, '默认应显示精选事件');
  await page.click('#all');
  const rows = await page.locator('#list .entry').evaluateAll(entries => entries.map(entry => ({
    date: entry.querySelector('time').dateTime,
    product: entry.querySelector('summary .meta b').textContent,
    url: entry.querySelector('details a').getAttribute('href')
  })));
  assert.deepEqual(rows, data.map(({date, product, url}) => ({date, product, url})));
  await page.click('#best');
  assert.equal(await records.count(), featured.length);
  await page.click('#all');

  await records.first().locator('summary').click();
  await records.first().locator('[data-go]').click();
  assert(await page.isVisible('#guide'));
  assert.equal(await page.inputValue('#route'), data[0].route);
  await page.click('#prod');
  await page.fill('#q', 'DeepSeek R1');
  assert(await records.filter({ hasText: 'DeepSeek-R1' }).count() > 0);
  await page.fill('#q', 'no_such_event_7z');
  assert.equal(await records.count(), 0);
  await page.click('#reset');
  await page.selectOption('#kind', data[0].type);
  assert.equal(await records.count(), data.filter(x => x.type === data[0].type).length);
  await page.click('#reset');

  const vendors = ['DeepSeek', 'Anthropic'];
  await page.click('#picker');
  for (const vendor of vendors) await page.check(`#checks input[value="${vendor}"]`);
  await page.click('#apply');
  const subset = data.filter(x => vendors.includes(x.focus));
  assert.equal(await records.count(), subset.length);
  const year = subset.at(-1).date.slice(0, 4);
  await page.click(`#years [data-year="${year}"]`);
  await page.click('#order');
  assert.deepEqual(
    await page.locator('#list time').evaluateAll(times => times.map(t => t.dateTime)),
    subset.map(x => x.date).filter(date => date.startsWith(year)).reverse()
  );
  await page.click('#reset');
  await page.click('#tech');
  const routes = await page.locator('#route option').evaluateAll(options => options.map(o => o.value));
  assert.deepEqual(routes.slice().sort(), [...new Set(data.map(x => x.route))].sort());
  for (const route of routes) {
    await page.selectOption('#route', route);
    assert.deepEqual(
      await records.locator('a').evaluateAll(links => links.map(a => a.getAttribute('href'))),
      data.filter(x => x.route === route).map(x => x.url),
      route
    );
    await checkWidth(page);
  }
}

async function checkDownload(page) {
  await page.click('#about');
  assert(await page.isVisible('#info'));
  if (!await page.locator('#info #download').count()) await page.keyboard.press('Escape');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#download')
  ]);
  assert.equal(await download.failure(), null);
  const file = await readFile(await download.path());
  assert(file.equals(await readFile(workbook)), '下载文件与仓库中的资料底表不一致');
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const width of [1360, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        hasTouch: width === 390,
        isMobile: width === 390,
        reducedMotion: 'reduce',
        offline: true
      });
      page.setDefaultTimeout(6000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(home);
      await checkWidth(page);
      await checkAtlas(page);
      await page.goto(home);
      await checkArchive(page);
      await checkDownload(page);
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`${width}px · 横轴、${data.length} 条记录、筛选、技术路线及底表下载通过`);
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
