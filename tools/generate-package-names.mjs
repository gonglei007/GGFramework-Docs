import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// A repository move need not change the UPM key, assembly or public namespace.
// If any of these contracts change, revise the migration notes in the same PR.
const compatibility = [
  ['core.audio', 'GGAudio', 'GGFramework.Core.Audio.Runtime', 'GGFramework.Core.Audio'],
  ['core.persistence', 'GGData', 'GGFramework.Core.Persistence.Runtime', 'GGFramework.Core.Persistence'],
  ['core.securestorage', 'GGData', 'GGFramework.Core.SecureStorage.Runtime', 'GGFramework.Core.SecureStorage'],
  ['gguser.session', 'GGUser', 'GGFramework.GGUser.Hosting', 'GGFramework.GGUser.Hosting'],
  ['gguser.channels', 'GGUser', 'GGFramework.GGUser.Channels', 'GGFramework.GGUser.Channels'],
];

const code = value => '`' + value + '`';
const namespace = name => name === '' ? '全局' : code(name);
const link = (name, url) => `[${code(name)}](${url})`;

export function renderNames(packages, index) {
  const byAssembly = new Map(index.map(row => [row.assembly, row]));
  assert.equal(index.length, byAssembly.size, 'Duplicate assembly in API index');
  const owners = new Map();
  const rows = [
    '| 维护仓库 | UPM 包 ID | 程序集 | 公开命名空间 | API |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const pkg of packages) {
    assert.ok(!owners.has(pkg.id), 'Duplicate UPM key ' + pkg.id);
    owners.set(pkg.id, pkg.repo);
    assert.ok(pkg.assemblies.length, 'Missing package assembly ' + pkg.id);
    for (const asm of pkg.assemblies) {
      const row = byAssembly.get(asm.name);
      assert.equal(row?.id, pkg.id, 'API owner mismatch for ' + asm.name);
      byAssembly.delete(asm.name);
      assert.equal(row.file, asm.name + '.txt', 'Unexpected API path for ' + asm.name);
      const names = [...row.namespaces].sort().map(namespace);
      for (const name of [...row.forwardedNamespaces].sort()) names.push('类型转发至 ' + namespace(name));
      rows.push(`| GGFramework-${pkg.repo} | ${link(pkg.id, pkg.manifest)} | ${link(asm.name, asm.source)} | ${names.join('<br>') || '无公开类型'} | [签名](api/${row.file}) |`);
    }
  }
  assert.equal(byAssembly.size, 0, 'Unexpected API assemblies: ' + [...byAssembly.keys()].join(', '));
  return rows.join('\n');
}

export function checkMigration(packages, index) {
  for (const [suffix, repo, assembly, ns] of compatibility) {
    const id = 'com.gonglei.ggframework.' + suffix;
    const pkg = packages.find(p => p.id === id);
    assert.equal(pkg?.repo, repo, 'Review migration for ' + id);
    const row = index.find(i => i.id === id && i.assembly === assembly);
    assert.ok(row?.namespaces.includes(ns), 'Review assembly and namespace for ' + id);
    if (suffix === 'gguser.channels') {
      assert.ok(row.forwardedNamespaces.includes('GGFramework.GGUser.Hosting'), 'Review Channels type forwarding');
      assert.ok(!row.namespaces.includes('GGFramework.GGUser.Hosting'), 'Only Session should define Hosting');
    }
  }
}

export function updateNames(document, table) {
  const marker = /<!-- package-names:start -->\n[\s\S]*?<!-- package-names:end -->/g;
  assert.equal(document.match(marker)?.length, 1, 'Expected one package names table');
  return document.replace(marker, () => '<!-- package-names:start -->\n' + table + '\n<!-- package-names:end -->');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const check = args[0] === '--check';
  assert.equal(args.length, check ? 1 : 0, 'Usage: node tools/generate-package-names.mjs [--check]');
  const dir = new URL('../architecture/', import.meta.url);
  const json = path => JSON.parse(readFileSync(new URL(path, dir), 'utf8'));
  const { packages } = json('framework-architecture.json');
  const index = json('api/index.json');
  const file = new URL('package-names.md', dir);
  const document = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const result = updateNames(document, renderNames(packages, index));
  checkMigration(packages, index);
  if (check) assert.ok(document === result, 'Stale package names. Run node tools/generate-package-names.mjs');
  else writeFileSync(file, result);
  console.log(`${packages.length} packages, ${index.length} assemblies, ${compatibility.length} migration checks`);
}
