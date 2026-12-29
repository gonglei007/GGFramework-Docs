// Audit this aligned release snapshot. Other supported versions may deliberately differ.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { memoryPackages } from './memory-packages.mjs';

const read = file => readFileSync(new URL('../architecture/' + file, import.meta.url), 'utf8');
const framework = JSON.parse(read('framework-architecture.json'));
const demo = JSON.parse(read('demo-dependencies.json'));
const html = read('ggframework-architecture.html');
for (const [id, expected] of [['framework-architecture', framework], ['demo-dependencies', demo]]) {
  const body = html.split(`<script id="${id}" type="application/json">`)[1]?.split('</script>')[0];
  assert.ok(body, id);
  assert.deepEqual(JSON.parse(body), expected, id);
}

const prefix = 'com.gonglei.ggframework.';
const packages = new Map(framework.packages.map(p => [p.id, p]));
const owners = new Map();
for (const pkg of packages.values()) {
  for (const { name } of pkg.assemblies) {
    assert.ok(!owners.has(name), 'Duplicate assembly ' + name);
    owners.set(name, pkg.id);
  }
}
let references = 0;
const edges = [];
for (const { id, dependencies, assemblies } of packages.values()) {
  for (const [to, version] of Object.entries(dependencies)) {
    if (!to.startsWith(prefix)) continue;
    assert.equal(packages.get(to)?.version, version, `${id} -> ${to}`);
    edges.push({ from: id, to, version });
  }
  for (const assembly of assemblies) {
    for (const name of assembly.references) {
      if (!name.startsWith('GGFramework.')) continue;
      const owner = owners.get(name);
      assert.ok(owner && (owner === id || Object.hasOwn(dependencies, owner)), `${id} -> ${name}`);
      references++;
    }
  }
}
const installed = new Set(demo.packages.map(p => p.id));
assert.equal(installed.size, demo.packages.length, 'Duplicate Demo package');
assert.deepEqual(demo.edges.filter(e => e.kind === 'host').map(e => [e.from, e.to]).sort(),
  demo.packages.filter(p => p.direct).map(p => ['demo', p.id]).sort(), 'Demo direct installations');
for (const id of memoryPackages.keys()) assert.ok(installed.has(id), 'Missing embedded package ' + id);
for (const installedPackage of demo.packages) {
  const { id, packageVersion } = installedPackage;
  const pkg = packages.get(id);
  assert.equal(pkg?.version, packageVersion, id);
  const memory = memoryPackages.get(id);
  if (memory || installedPackage.embedded) {
    assert.equal(memory?.repo, pkg.repo, id);
    assert.equal(installedPackage.embedded, true, id);
    assert.equal(installedPackage.direct, true, id);
    assert.equal(installedPackage.version, 'file:' + id, id);
    assert.equal(installedPackage.revision, demo.revision, id + ' Demo revision');
    assert.equal(installedPackage.ownerRevision, pkg.revision, id + ' owner revision');
    continue;
  }
  // A release tag or explicit export fixes more than a version string.
  const source = framework.repositories.find(r => r.repo === pkg.repo);
  if (pkg.tag || pkg.revision !== source.sha) {
    assert.equal(installedPackage.revision, pkg.revision, id + ' export');
  }
}
const expected = edges.filter(e => installed.has(e.from));
const actual = demo.edges.filter(e => e.kind === 'package').map(({ from, to, version }) => ({ from, to, version }));
for (const edge of actual) assert.ok(installed.has(edge.to), 'Uninstalled dependency ' + edge.to);
const key = e => [e.from, e.to, e.version].join(' ');
assert.deepEqual(actual.map(key).sort(), expected.map(key).sort(), 'Demo dependencies');
console.log(`${packages.size} framework packages, ${edges.length} package edges, ${references} named assembly references, ${installed.size} installed packages, ${actual.length} installed edges`);
