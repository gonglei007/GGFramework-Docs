// Fetch only the public revisions needed to reproduce the framework inventory.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
assert.ok(root, 'Provide an empty parent directory for CI checkouts');
mkdirSync(root);
const sources = JSON.parse(readFileSync(new URL('../architecture/framework-sources.json', import.meta.url)));
for (const { repo, sha, exports = [] } of sources) {
  assert.match(repo, /^(Core|GG[A-Za-z]+)$/);
  assert.match(sha, /^[0-9a-f]{40}$/);
  const dir = join(root, 'GGFramework-' + repo);
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
  mkdirSync(dir);
  git('init', '-q');
  const refs = [sha];
  for (const item of exports) {
    assert.match(item.sha, /^[a-f0-9]{40}$/);
    if (!item.tag) {
      refs.push(item.sha);
      continue;
    }
    assert.match(item.tag, /^[a-zA-Z0-9_.-]+$/);
    refs.push('refs/tags/' + item.tag + ':refs/tags/' + item.tag);
  }
  git('fetch', '--quiet', '--depth=1', '--no-tags',
    'https://github.com/gonglei007/GGFramework-' + repo + '.git', ...refs);
  for (const { tag, sha } of exports) assert.equal(git('rev-parse', (tag || sha) + '^{commit}'), sha, tag || sha);
}
