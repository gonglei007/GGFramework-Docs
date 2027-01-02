// Validate documented installation routes against published packages, independently of Demo pins.
// node tools/check-readme-packages.mjs <workspace> uses local checkouts and tags.
// --online reads only public files. No source from the module repositories is executed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
assert.ok(root, 'Specify workspace root or --online');
const status = readFileSync(new URL('../roadmap/package-status.md', import.meta.url), 'utf8');
const read = (name, path, ref = 'main') => {
  const repo = 'GGFramework-' + name;
  if (root === '--online') return execFileSync('curl', [
    '-fsSL', '--retry', '3', '--max-time', '30',
    'https://raw.githubusercontent.com/gonglei007/' + repo + '/' + ref + '/' + path
  ], { encoding: 'utf8' });
  const dir = join(root, repo);
  return ref === 'main' ? readFileSync(join(dir, path), 'utf8')
    : execFileSync('git', ['-C', dir, 'show', ref + ':' + path], { encoding: 'utf8' });
};

const groups = 'GGResource/Packages/com.gonglei.ggframework.ggresource.groups';
const websocket = 'GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket';
const loading = groups.replace('.groups', '.loading');
const landing = new Map();
for (const [name, id, path, guide, source, methods] of [
  ['GGResource','ggresource.groups',groups,groups + '/README.md','ResourceGroups','RegisterAsset AcquireAsset Inspect ListenAsset'],
  ['GGResource','ggresource.loading',loading,loading + '/README.md'],
  ['GGNetwork','ggnetwork.transport','Transport','Packaging/README-transport.md','Raw/RawHttpExchange','SendAsync'],
  ['GGNetwork','ggnetwork.websocket',websocket,websocket + '/README.md','WebSocketPomeloClient','RequestJsonAsync'],
  ['GGUI','ggui.ugui','UGUI','Packaging/README-hosted.md','Hosting/UIHost','Initialize RegisterLayer Present']
]) {
  const row = status.split('\n').find(l => l.includes('<br>`' + id + '`'));
  const tag = row?.match(/\[`([\w.-]+)`\]/)?.[1];
  assert.ok(tag, 'Missing release for ' + id);
  const pkg = JSON.parse(read(name, path + '/package.json', tag));
  assert.equal(pkg.name, 'com.gonglei.ggframework.' + id);
  assert.ok(tag.endsWith('-v' + pkg.version), tag);
  if (!landing.has(name)) landing.set(name, read(name, 'README.md'));
  const home = landing.get(name);
  const instructions = read(name, guide);
  const url = 'https://github.com/gonglei007/GGFramework-' + name + '.git?path=/' + path + '#' + tag;
  assert.ok(instructions.includes(url), guide + ' should install ' + url);
  assert.ok(home.includes('](' + guide) && home.includes(tag), name + ' missing route to ' + tag);
  if (id === 'ggresource.loading') {
    assert.ok(instructions.includes('#groups-v' + pkg.dependencies['com.gonglei.ggframework.ggresource.groups']));
  }
  if (id === 'ggnetwork.websocket') {
    assert.ok(home.includes(guide + '#断开和重连)') && /^## 断开和重连\s*$/m.test(instructions));
  }
  if (source) {
    const code = read(name, path + '/Runtime/' + source + '.cs', tag);
    for (const method of methods.split(' ')) {
      assert.match(code, new RegExp('public [^\\n]*\\b' + method + '\\s*\\('), tag + ' missing ' + method);
    }
  }
  console.log(pkg.name, tag, 'OK');
}
