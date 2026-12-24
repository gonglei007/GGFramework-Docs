// Run with the same Playwright installation as check-readme.cjs.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');

const url = pathToFileURL(path.resolve(__dirname, '../architecture/hot-update-architecture.html')).href;
const readings = { 1: ['v1', '10', 'Bundle v1', '7'], 2: ['v2', '20', 'Bundle v2', '14'] };

async function check(page, width) {
  await page.setViewportSize({ width, height: 850 });
  await page.goto(url);
  const click = selector => page.locator(selector).click();
  const text = selector => page.locator(selector).innerText();
  async function verify(version, previous) {
    assert.deepEqual(await page.locator('.active strong').allTextContents(), readings[version]);
    assert.equal((await text('#pointers')).replace(/\s+/g, ' '),
      '当前 v' + version + ' 上一套 ' + (previous ? 'v' + previous : '—'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.equal(await text('.tag'), 'preview.4');
  await verify(1);
  await click('nav a[href="#download"]');
  for (const [name, steps, from, previous, to] of [
    ['download', 6, 1, null, 1],
    ['upgrade', 5, 1, null, 2],
    ['rollback', 6, 2, 1, 1],
    ['return', 6, 1, 2, 2]
  ]) {
    assert.equal(new URL(page.url()).hash, '#' + name);
    for (let i = 1; i <= steps; i++) {
      assert.equal(await text('#counter'), '第 ' + i + ' / ' + steps + ' 步');
      const changed = i === steps && to !== from;
      await verify(changed ? to : from, changed ? from : previous);
      if (name === 'download' && i === 4) assert.equal(await text('#planText'), 'Confirm(2, 132096)');
      if (name === 'download' && i === 5) assert.match(await text('.bundle b'), /206.*128 KiB/);
      if (i < steps) await click('#next');
    }
    if (name !== 'return') await click('.continue');
  }
  await click('#prev');
  await verify(1, 2);
  await click('#next');
  await click('#next');
  assert.ok(await page.locator('#prev').isDisabled());
  for (const [hash, version] of [['digest', 2], ['syntax', 2], ['write', 1]]) {
    await page.goto(url + '#' + hash);
    await page.locator('.faults a[aria-current][href="#' + hash + '"]').waitFor();
    for (let i = 0; i < 3; i++) {
      if (i) await click('#next');
      await verify(version, version === 2 ? 1 : null);
    }
    assert.ok(await page.locator('.map .failed').isVisible());
  }
  await click('nav a[href="#overview"]');
  await click('[data-part="bundle"]');
  assert.match(await text('.track [aria-current]'), /加载 Bundle/);
  await click('.track button:last-child');
  await verify(2, 1);
  console.log('Hot update scenarios passed at ' + width + 'px');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [1440, 375]) await check(page, width);
    await page.clock.install();
    await page.goto(url + '#upgrade');
    await page.reload();
    await page.locator('#playback').click();
    await page.clock.fastForward(4100);
    await page.locator('#playback').click();
    await page.clock.fastForward(4100);
    assert.equal(await page.locator('#counter').innerText(), '第 2 / 5 步');
    await page.locator('#playback').click();
    await page.clock.runFor(12500);
    assert.equal(await page.locator('#playback').innerText(), '播放');
    assert.deepEqual(await page.locator('.active strong').allTextContents(), readings[2]);
    assert.deepEqual(errors, []);
    console.log('Playback, pause and automatic stop passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
