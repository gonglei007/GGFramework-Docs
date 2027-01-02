// Run with Playwright and Chromium installed. The commit must be visible on GitHub.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { packages, source } = require('../architecture/demo-dependencies.json');

const ref = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const repo = 'https://github.com/' + (process.env.GITHUB_REPOSITORY || 'gonglei007/GGFramework-Docs');
const modules = ['Core', 'GGResource', 'GGNetwork', 'GGUI', 'GGUser', 'GGRendering', 'GGAudio', 'GGData', 'GGClient'];
const links = [
  ['运行 Demo', '快速开始'], ['选择模块', '模块仓库索引'],
  ['架构', '模块关系'], ['实践', '工程实践'],
];

// GitHub may replace the server-rendered article during hydration. Resolve
// the current image on every poll and never retain its old element handle.
async function waitForImage(page, name) {
  await page.waitForFunction(alt => {
    const images = [...document.querySelectorAll('article img, [role="article"] img')]
      .filter(el => el.alt === alt);
    if (images.length !== 1) return false;
    const img = images[0];
    img.scrollIntoView({ block: 'center', behavior: 'instant' });
    return img.isConnected && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
  }, name, { polling: 100, timeout: 30000 });
}

async function testImageReplacement(page) {
  await page.setContent('<article><img alt="fixture"></article>');
  await page.evaluate(() => {
    const first = document.querySelector('img');
    first.scrollIntoView = () => {
      const next = first.cloneNode();
      next.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="1"/>');
      first.replaceWith(next);
    };
  });
  await waitForImage(page, 'fixture');
  assert.equal(await page.locator('img').evaluate(img => img.naturalWidth), 2);
}

async function audit(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const article = page.getByRole('article');
  const heading = name => article.getByRole('heading', { name, exact: true });
  const link = name => article.getByRole('link', { name, exact: true });
  await heading('GGFramework').waitFor({ timeout: 45000 });
  const core = packages.find(pkg => pkg.id === 'com.gonglei.ggframework.core');
  assert.equal(await link('Core v' + core.packageVersion).getAttribute('href'), core.manifestUrl || source);
  const history = await link('各版升级与回退记录').getAttribute('href');
  assert.ok(decodeURIComponent(history).endsWith('/roadmap/hot-update-history.md'));
  assert.ok(require('node:fs').readFileSync('roadmap/hot-update-history.md', 'utf8').includes('## 热更新版本'));
  // Only visible quick-start text counts. Archived snippets must not mask a broken first run.
  const quick = await heading('快速开始').evaluate(h => {
    const lines = [];
    for (let e = h.parentElement.classList.contains('markdown-heading') ? h.parentElement.nextElementSibling : h.nextElementSibling;
      e && !e.matches('h2, .markdown-heading:has(h2)'); e = e.nextElementSibling) {
      if (e.getClientRects().length && !e.matches('details')) lines.push(e.innerText);
    }
    return lines.join('\n');
  });
  const steps = ['git clone https://github.com/gonglei007/GGFramework-Demo.git',
    'GGFramework-Demo/unity_project', 'Play Showcase', '离线探索', '启程',
    '全部模块', '资源管理', '加载 / 获取引用', '释放一个引用', '1 → 2 → 1 → 0'];
  let offset = 0;
  for (const step of steps) {
    const i = quick.indexOf(step, offset);
    assert.ok(i >= 0, 'Missing or out of order in quick start: ' + step);
    offset = i + step.length;
  }
  for (const name of ['GGFramework · Unity 模块化游戏框架', '晴空港大厅']) {
    await waitForImage(page, name);
    await article.getByRole('img', { name, exact: true }).waitFor();
  }
  const demo = 'https://github.com/gonglei007/GGFramework-Demo';
  const lobby = article.getByRole('img', { name: '晴空港大厅', exact: true });
  const photo = await lobby.evaluate(img => ({
    src: img.dataset.canonicalSrc || img.src,
    href: decodeURIComponent(img.closest('a').href),
    width: img.naturalWidth,
    height: img.naturalHeight,
  }));
  assert.match(photo.src, /^https:\/\/raw\.githubusercontent\.com\/gonglei007\/GGFramework-Demo\/[0-9a-f]{40}\/documents\/images\/skyport\/harbor\.png$/);
  assert.ok(photo.width >= 1200 && photo.height >= 720);
  assert.equal(photo.href, demo + '#快速开始');
  for (const [label, anchor] of [['Demo 工程', 'readme'], ['按模块查看操作', '体验模块'],
    ['Unity 6000.7.0f1 · Windows Player 实拍', '功能截图']]) {
    assert.equal(decodeURIComponent(await link(label).getAttribute('href')), demo + '#' + anchor);
  }
  for (const name of modules) {
    const target = new URL(await link(name).getAttribute('href'), repo);
    assert.equal(target.origin + target.pathname, 'https://github.com/gonglei007/GGFramework-' + name);
    assert.ok(target.hash);
  }
  const experimentLinks = [
    ['比较九组 UDP 数据', 'https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/多人游戏弱网、预测与状态恢复.md'],
    ['复查补拉与快照', 'https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#弱网与恢复对照'],
    ['运行五条路径', 'https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#从登录到连续重玩'],
    ['复现五组失败对照', 'architecture/runtime-paths.md#先让错误复现'],
    ['查看七组实测证据', 'https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/失败案例与反向验证.md'],
    ['核对实测与真机边界', 'https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/GGFramework完整业务流程与真机验证.md'],
    ['核对服务端流水', 'https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/服务端多进程与故障恢复实测.md'],
    ['检查客户端重发', 'https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#结算结果未知时'],
    ['看四组对照', 'https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/Unity客户端性能与渲染实测.md'],
    ['在 Demo 中复现', demo + '/blob/main/documents/player-performance.md'],
  ];
  for (const [label, target] of experimentLinks) {
    const href = decodeURIComponent(await link(label).getAttribute('href'));
    if (target.startsWith('architecture/')) {
      const url = new URL(href, repo);
      assert.equal(url.origin, 'https://github.com');
      assert.ok(href.includes('/gonglei007/GGFramework-Docs/blob/') && href.endsWith('/' + target));
    } else {
      assert.equal(href, target);
    }
  }
  const practiceLinks = await article.locator('a[href*="GameDevMind/blob/main/docs/"]').evaluateAll(
    list => list.map(a => decodeURIComponent(a.pathname)).filter(p => p.endsWith('实践.md')));
  assert.equal(new Set(practiceLinks).size, 6);
  for (const [width, height] of [[1440, 900], [390, 844], [320, 740]]) {
    await page.setViewportSize({ width, height });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(await lobby.evaluate(img => {
      const r = img.getBoundingClientRect();
      return r.width > 0 && r.left >= 0 && r.right <= innerWidth;
    }));
    for (const [name] of experimentLinks) {
      assert.ok(await link(name).evaluate(el => [...el.getClientRects()].every(r =>
        r.width > 0 && r.left >= 0 && r.right <= innerWidth + 1)), name);
    }
    for (const [name, section] of links) {
      await link(name).click();
      await page.waitForFunction(el => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight;
      }, await heading(section).elementHandle());
      assert.equal(decodeURIComponent(new URL(page.url()).hash), '#' + section);
    }
    for (const name of modules) {
      const accessible = await link(name).evaluate(a => {
        const rect = a.getBoundingClientRect();
        return !a.closest('table,details') && rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth;
      });
      assert.ok(accessible, name + ' at ' + width + 'px');
    }
    console.log(url, width, 'OK');
  }
  // Check cross-repository navigation on the deployed homepage.
  if (url.endsWith('#readme')) {
    await link('按模块查看操作').click();
    await heading('体验模块').waitFor();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  }
  await link('六篇实践导读').click();
  await heading('从知识点到 Unity 工程：GGFramework 实践导读').waitFor();
}

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await testImageReplacement(page);
    await audit(page, repo + '/blob/' + ref + '/README.md');
    if (process.env.GITHUB_EVENT_NAME === 'push') await audit(page, repo + '#readme');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
