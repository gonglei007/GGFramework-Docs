import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { previewRelease } from './read-preview.mjs';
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
  mkdirSync(join(dir, 'unity_project/Packages/Previews'));
  const preview = commit('unity_project/Packages/Previews/test.tgz', 'new preview');
  assert.equal(readDemoLock(url).revision, preview);
  git('rm', lock);
  git('commit', '-m', 'delete lock');
  assert.throws(() => readDemoLock(url));
});

test('preview metadata is read from the pinned archive, without extracting files', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'demo-preview-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  const id = 'com.gonglei.ggframework.gglua';
  const rev = 'b'.repeat(40);
  const entry = {version:'file:Previews/' + id + '.tgz', dependencies:{}};
  mkdirSync(join(dir, 'package'));
  writeFileSync(join(dir, 'package/package.json'), JSON.stringify({name:id,version:'0.1.0-preview.1'}));
  const data = execFileSync('tar', ['-czf', '-', 'package/package.json'], {cwd:dir});
  const get = async url => {
    assert.equal(url, 'https://raw.githubusercontent.com/gonglei007/GGFramework-Demo/' + rev +
      '/unity_project/Packages/Previews/' + id + '.tgz');
    return data;
  };
  const result = await previewRelease(id, entry, rev, get);
  assert.equal(result.packageVersion, '0.1.0-preview.1');
  assert.match(result.archiveSha256, /^[a-f0-9]{64}$/);
  await assert.rejects(previewRelease(id, {...entry, version:'file:../bad.tgz'}, rev, get), /path/);
  await assert.rejects(previewRelease(id, {...entry, dependencies:{extra:'1.0.0'}}, rev, get), /manifest/);
  await assert.rejects(previewRelease(id, entry, rev, () => Buffer.from('broken')));
});
