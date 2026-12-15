// Run with Playwright and Chromium installed. The commit must be visible on GitHub.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { packages, source } = require('../architecture/demo-dependencies.json');

const ref = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const repo = 'https://github.com/' + (process.env.GITHUB_REPOSITORY || 'gonglei007/GGFramework-Docs');
const modules = ['Core', 'GGResource', 'GGNetwork', 'GGUI', 'GGUser', 'GGRendering', 'GGClient'];
const links = [
  ['运行 Demo', '快速开始'], ['选择模块', '模块仓库索引'],
  ['架构', '模块关系'], ['实践', '工程实践'],
];

async function audit(page, url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const article = page.getByRole('article');
  const heading = name => article.getByRole('heading', { name, exact: true });
  const link = name => article.getByRole('link', { name, exact: true });
  await heading('GGFramework').waitFor({ timeout: 45000 });
  const core = packages.find(pkg => pkg.id === 'com.gonglei.ggframework.core');
  assert.equal(await link('Core v' + core.packageVersion).getAttribute('href'), core.manifestUrl || source);
  const body = await article.innerText();
  for (const step of ['Play Showcase', '1 → 2 → 1 → 0', 'e2a7586', '6000.3.13f1']) {
    assert.ok(body.includes(step), 'Missing ' + step);
  }
  for (const name of ['GGFramework · Unity 模块化游戏框架', 'Windows Player 开发者体验大厅']) {
    const img = article.getByRole('img', { name, exact: true });
    await img.scrollIntoViewIfNeeded();
    await page.waitForFunction(el => el.complete && el.naturalWidth > 0, await img.elementHandle());
  }
  for (const name of modules) {
    const target = new URL(await link(name).getAttribute('href'), repo);
    assert.equal(target.origin + target.pathname, 'https://github.com/gonglei007/GGFramework-' + name);
    assert.ok(target.hash);
  }
  const practiceLinks = await article.locator('a[href*="GameDevMind/blob/main/docs/"]').evaluateAll(
    list => list.map(a => decodeURIComponent(a.pathname)).filter(p => p.endsWith('实践.md')));
  assert.equal(new Set(practiceLinks).size, 6);
  for (const [width, height] of [[1440, 900], [390, 844], [320, 740]]) {
    await page.setViewportSize({ width, height });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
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
  await link('六篇实践导读').click();
  await heading('从知识点到 Unity 工程：GGFramework 实践导读').waitFor();
}

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await audit(page, repo + '/blob/' + ref + '/README.md');
    if (process.env.GITHUB_EVENT_NAME === 'push') await audit(page, repo + '#readme');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
