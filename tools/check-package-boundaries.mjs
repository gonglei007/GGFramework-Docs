// Audit this aligned release snapshot. Other supported versions may deliberately differ.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
for (const { id, packageVersion } of demo.packages) {
  const pkg = packages.get(id);
  assert.equal(pkg?.version, packageVersion, id);
  // A release tag or explicit export fixes more than a version string.
  const source = framework.repositories.find(r => r.repo === pkg.repo);
  if (pkg.tag || pkg.revision !== source.sha) {
    const installedPackage = demo.packages.find(p => p.id === id);
    assert.equal(installedPackage.revision, pkg.revision, id + ' export');
  }
}
const expected = edges.filter(e => installed.has(e.from));
const actual = demo.edges.filter(e => e.kind === 'package').map(({ from, to, version }) => ({ from, to, version }));
const key = e => [e.from, e.to, e.version].join(' ');
assert.deepEqual(actual.map(key).sort(), expected.map(key).sort(), 'Demo dependencies');
console.log(`${packages.size} framework packages, ${edges.length} package edges, ${references} named assembly references, ${installed.size} installed packages, ${actual.length} installed edges`);
