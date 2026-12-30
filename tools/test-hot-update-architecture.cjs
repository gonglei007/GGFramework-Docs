// Run with the same Playwright installation as check-readme.cjs.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const { chromium } = require('playwright');

const url = pathToFileURL(path.resolve(__dirname, '../architecture/hot-update-architecture.html')).href;
const readings = { 1: ['v1', '10', 'Bundle v1', '7'], 2: ['v2', '20', 'Bundle v2', '14'] };

function checkDocumentation() {
  const read = file => readFileSync(path.resolve(__dirname, '..', file));
  const base = 'https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html';
  const svg = read('images/hot-update-mobile.svg').toString();
  assert.match(svg, /viewBox="0 0 720 1240"/);
  for (const label of ['preview.5', '候选目录清理', '临时回退', '回滚持久化']) assert.ok(svg.includes(label));
  const png = read('images/hot-update-mobile.png');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2160, 3720]);
  for (const file of ['README.md', 'architecture/architecture-diagram.md']) {
    const doc = read(file).toString();
    const images = file === 'README.md' ? 'images/' : '../images/';
    assert.ok(doc.includes('<a href="' + base + '"><img src="' + images + 'hot-update-mobile.png"'));
    assert.ok(doc.includes('](' + images + 'hot-update-mobile.svg)'));
    for (const hash of ['cleanup', 'fallback', 'persist', 'download', 'upgrade', 'rollback']) {
      assert.ok(doc.includes(base + '#' + hash + ')'), file + ' missing #' + hash);
    }
  }
}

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
  assert.equal(await text('.tag'), 'preview.11');
  await click('.recovery-nav a[href="#tolua"]');
  await click('.track button:last-child');
  await verify(2, 1);
  await click('.recovery-nav a[href="#hybrid"]');
  await click('.track button:nth-child(2)');
  await verify(1, null);
  await click('.track button:nth-child(4)');
  await verify(2, 1);
  await click('.track button:last-child');
  await verify(1, 2);
  await click('.recovery-nav a[href="#assets"]');
  await click('.track button:last-child');
  assert.deepEqual(await page.locator('.active strong').allTextContents(), ['v2','20','Bundle v2','7']);
  await page.goto(url);
  await page.reload();
  await verify(1);
  await click('.recovery-nav a[href="#stable"]');
  assert.match(await text('#pointers'), /当前 —/);
  await click('.track button:last-child');
  await verify(1, null);
  await click('#variants a[href="#canary"]');
  await click('.track button:last-child');
  await verify(2, null);
  for (const [family, scene, message] of [
    ['stable','renew',/只替换授权/], ['rescue','packaged',/安装包读取/],
    ['rescue','repair',/损坏记录的副本/], ['business','budget',/超过预算/]
  ]) {
    await click('.recovery-nav a[href="#'+family+'"]');
    await click('#variants a[href="#'+scene+'"]');
    await click('.track button:nth-child(2)');
    assert.match(await text('.description h3'), message);
    await click('.track button:last-child');
    await verify(1, null);
  }
  for (const [id, state] of [['rescue',1],['business',1],['standby',1],['checkpoint',2],['withdrawal',1]]) {
    await click('.recovery-nav a[href="#'+id+'"]');
    await click('.track button:last-child');
    await verify(state, id === 'checkpoint' ? 1 : null);
  }
  await click('#variants a[href="#blocked"]');
  await click('.track button:last-child');
  assert.deepEqual(await page.locator('.active strong').allTextContents(), ['—','—','—','—']);
  assert.match(await text('.description h3'), /停止|停用/);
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

async function checkRecovery(page, width) {
  await page.setViewportSize({width, height:850});
  await page.goto(url);
  const click = selector => page.locator(selector).click();
  const next = () => click('#next');
  const choose = name => click('#variants a[href="#' + name + '"]');
  const statuses = () => page.locator('#recoveryMap b').allTextContents();
  async function state(active, disk, memoryOnly) {
    assert.deepEqual(await page.locator('.active strong').allTextContents(),
      active ? readings[active] : ['—','—','—','—']);
    assert.equal(await page.locator('#pointers').textContent(),
      '当前 v' + disk + '　上一套 v' + (disk === 1 ? 2 : 1));
    const mode = active ? 'IsMemoryOnly = ' + memoryOnly : '尚未启动';
    assert.equal(await page.locator('#network').textContent(), mode);
    assert.equal(await page.locator('#diskSummary').textContent(), '磁盘 v' + disk + ' · ' + mode);
    assert.equal(await page.locator('#diskSummary').isVisible(), width <= 990);
    assert.ok(await page.locator('#recoveryMap').isVisible());
    assert.ok(await page.locator('#releaseMap').isHidden());
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await click('.recovery-nav a[href="#cleanup"]');
  await state(null, 2);
  await next();
  assert.deepEqual(await statuses(), ['无引用','保留','跳过']);
  await next();
  assert.deepEqual(await statuses(), ['已删除','保留','跳过']);
  await state(null, 2);
  await choose('defer');
  await next();
  assert.deepEqual(await statuses(), ['暂留','保留','跳过']);
  assert.match(await page.locator('.description p').innerText(), /LastCleanupError/);
  await state(null, 2);
  await choose('cleanup');
  await click('.track button:last-child');
  await click('.continue');
  assert.equal(new URL(page.url()).hash, '#fallback');
  await state(null, 2);
  await click('[data-part="r1"]');
  await state(null, 2);
  await next();
  await state(1, 2, true);
  await choose('restart');
  await state(1, 2, true);
  await next();
  await state(2, 2, false);
  await choose('fallback');
  await click('[data-part="r2"]');
  await click('.continue');
  assert.equal(new URL(page.url()).hash, '#persist');
  await state(1, 2, true);
  await next();
  await state(1, 2, true);
  for (let i = 0; i < 3; i++) {
    await next(); // Main commit, then two independent offline launches.
    await state(1, 1, false);
  }
  assert.match(await page.locator('.description h3').innerText(), /连续两次/);
  await click('.track button:nth-child(3)');
  await click('#prev');
  await state(1, 2, true);
  await choose('mismatch');
  await next();
  await state(1, 2, true);
  assert.equal((await statuses())[0], '摘要不符');
  await choose('persist-write');
  await click('.record');
  await state(1, 2, true);
  assert.equal((await statuses())[2], '主记录失败');
  await click('.continue');
  assert.equal(new URL(page.url()).hash, '#persist');
  await state(1, 2, true);
  await click('.record');
  await state(1, 1, false);
  await choose('mirror');
  await click('[data-part="r2"]');
  assert.equal((await statuses())[2], '备份失败');
  await state(1, 1, false);
  await next();
  await state(1, 1, false);
  await click('.continue');
  assert.ok(await page.locator('#recoveryMap').isHidden());
  assert.ok(await page.locator('#releaseMap').isVisible());
  await click('.record');
  assert.deepEqual(await page.locator('.active strong').allTextContents(), readings[2]);
  for (const hash of ['cleanup','defer','fallback','restart','persist','persist-write','mirror','mismatch']) {
    await page.goto(url + '#' + hash);
    await page.locator('#variants a[aria-current][href="#' + hash + '"]').waitFor();
    assert.ok(await page.locator('.track button:first-child[aria-current]').isVisible());
  }
  console.log('Recovery, retries and durable choices passed at ' + width + 'px');
}

(async () => {
  checkDocumentation();
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [1440, 375]) await check(page, width);
    for (const width of [1440, 375, 320]) await checkRecovery(page, width);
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
    await page.locator('.recovery-nav a[href="#persist"]').click();
    await page.locator('#playback').click();
    await page.clock.fastForward(4100);
    await page.locator('#variants a[href="#persist-write"]').click();
    await page.clock.fastForward(9000);
    assert.equal(await page.locator('#counter').innerText(), '第 1 / 3 步');
    assert.equal(await page.locator('#playback').innerText(), '播放');
    assert.deepEqual(errors, []);
    console.log('Playback, pause and automatic stop passed');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
