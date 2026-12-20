import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readDemoLock } from './read-demo-lock.mjs';

test('follow the last lock change, not later doc commits or deleted locks', t => {
  const dir = mkdtempSync(join(tmpdir(), 'demo test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-c','user.name=Test','-c','user.email=test@example.org',
    '-c','commit.gpgsign=false','-c','core.autocrlf=false',...args], {cwd: dir, encoding:'utf8'}).trim();
  git('init', '-b', 'main');
  git('config', 'uploadpack.allowFilter', 'true');
  const url = pathToFileURL(dir).href;
  const lock = 'unity_project/Packages/packages-lock.json';
  mkdirSync(join(dir, 'unity_project/Packages'), {recursive:true});
  const commit = (path, text) => {
    writeFileSync(join(dir, path), text);
    git('add', path);
    git('commit', '-m', path);
    return git('rev-parse', 'HEAD');
  };
  const revision = commit(lock, '{}\n');
  commit('README.md', 'only docs');
  assert.deepEqual(readDemoLock(url), {revision, text:'{}\n'});
  const changed = commit(lock, '{"dependencies":{}}');
  assert.equal(readDemoLock(url).revision, changed);
  git('rm', lock);
  git('commit', '-m', 'delete lock');
  assert.throws(() => readDemoLock(url));
});
