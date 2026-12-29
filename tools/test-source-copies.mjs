import assert from 'node:assert/strict';
import test from 'node:test';
import { checkExports, fingerprint, scanSources, verify } from './check-source-copies.mjs';
import { memoryPackages, memoryManifest } from './memory-packages.mjs';

const policy = { legacy: [], independent: [] };
const src = 'namespace GG { public sealed class Store { public int Value => 1; } }';
const file = (repo, path, text = src) => fingerprint({ repo, path, text });
const owner = file('GGData', 'Persistence/Runtime/Store.cs');
const copy = file('Demo', 'Assets/Store.cs', src.replace('1', '2'));
const reviewed = { legacy: [{ source: owner.id, consumers: { [copy.id]: copy.sha256 } }], independent: [] };

test('HEAD mode catches a renamed, reformatted file in a different package', () => {
  const sources = [{ repo: 'Core', sha: 'a'.repeat(40) }, { repo: 'GGData', sha: 'b'.repeat(40) }];
  const read = (_, repo, revision) => {
    assert.equal(revision, 'HEAD');
    return [{ repo, path: repo === 'Core' ? 'Runtime/Accidental.cs' : 'Persistence/Runtime/Store.cs',
      text: repo === 'Core' ? '/* moved */\n' + src.replace('public int', 'public\n int') : src }];
  };
  const { files } = scanSources('.', sources, true, read);
  assert.throws(() => verify(files, policy), /Unexpected duplicate body:.*\n  Core\/Runtime\/Accidental\.cs/);
});

test('pinned mode uses commit objects, reads distinct exports once and checks their origin', () => {
  const source = { repo: 'GGUI', sha: 'a'.repeat(40), exports: [
    { sha: 'b'.repeat(40), path: 'UGUI/package.json' },
    { sha: 'a'.repeat(40), path: 'Another/package.json' },
  ] };
  const calls = [];
  const read = (_, repo, revision, folder) => {
    calls.push([revision, folder]);
    return [{ repo, text: src, path: folder ? 'UGUI/Runtime/Store.cs' : 'GGUI/Assets/Scripts/GGUI/Store.cs' }];
  };
  const result = scanSources('.', [source], false, read);
  assert.deepEqual(calls, [[source.sha, undefined], [source.exports[0].sha, 'UGUI']]);
  assert.equal(result.files.length, 1);
  assert.equal(result.mirrors, 1);
});

test('embedded mirrors require full tree equality and never hide a third copy', () => {
  const specs = [...memoryPackages.values()];
  const sources = specs.map(({ repo }) => ({ repo, sha: 'a'.repeat(40),
    exports: [{ path: memoryManifest, sha: 'b'.repeat(40) }] }));
  sources.push({ repo: 'Demo', sha: 'c'.repeat(40) });
  const tree = (_, repo, rev, path) => {
    assert.equal(rev, heads ? 'HEAD' : (repo === 'Demo' ? 'c' : 'b').repeat(40));
    if (repo === 'Demo') return specs.find(s => s.folder === path)?.repo;
    assert.equal(path, 'Memory~');
    return repo;
  };
  const folder = specs[0].folder;
  let extra = [];
  const read = (_, repo, rev, dir) => {
    if (repo === 'Demo') return [{repo, path: folder + '/Store.cs', text: src}, ...extra];
    return repo === 'Core' && (dir || heads) ? [{repo, path: 'Memory~/Store.cs', text: src}] : [];
  };
  let heads;
  for (heads of [false, true]) {
    extra = [];
    const scan = () => scanSources('.', sources, heads, read, tree);
    assert.deepEqual(scan().files.map(f => f.id), ['Core/Memory~/Store.cs']);
    assert.throws(() => scanSources('.', sources, heads, read,
      (p, repo, rev, path) => path === folder ? 'changed' : tree(p, repo, rev, path)), /differs from Core/);
    extra.push({repo:'Demo', path: folder + '-copy/Store.cs', text: src});
    assert.throws(() => verify(scan().files, policy), /Unexpected duplicate/);
  }
});

test('changed body, filename and namespace still collide by top-level type', () => {
  const other = file('Demo', 'Assets/Other.cs', 'namespace Other; public class Store { public int Count; }');
  assert.throws(() => verify([owner, other], policy), /Unexpected duplicate type:Store/);
});

test('a same-repo copy is rejected even in a vendor directory', () => {
  const vendor = file('GGData', 'Host/Assets/Plugins/Other.cs', '// old\n' + src);
  assert.throws(() => verify([owner, vendor], policy), /Unexpected duplicate body:/);
  assert.doesNotThrow(() => verify([vendor, file('GGUI', 'GGUI/Assets/LocalPackages/Other.cs')], policy));
});

test('renaming a long class and its file does not evade structural comparison', () => {
  const code = src.replace('public int Value => 1;', 'public Store Clone() => new Store();\n' +
    Array.from({ length: 12 }, (_, n) => 'public int N' + n + ' => ' + n + ';').join('\n'));
  assert.throws(() => verify([file('GGData', 'A.cs', code), file('GGData', 'B.cs', code.replaceAll('Store', 'Cache'))],
    policy), /Unexpected duplicate shape:/);
});

test('legacy exceptions bind exact paths, upstream and downstream hash', () => {
  assert.doesNotThrow(() => verify([owner, copy], reviewed));
  assert.throws(() => verify([copy], reviewed), /Missing canonical source/);
  assert.throws(() => verify([owner, { ...copy, sha256: 'bad' }], reviewed), /Legacy copy changed/);
  assert.throws(() => verify([owner, copy, file('Demo', 'New/Store.cs')], reviewed), /Unexpected duplicate/);
  assert.throws(() => verify([owner], reviewed), /Stale copy review/);
});

test('an independently reviewed name collision must not turn into a copy', () => {
  const approved = { legacy: [], independent: [[owner.id, copy.id]] };
  assert.doesNotThrow(() => verify([owner, copy], approved));
  assert.throws(() => verify([owner, file('Demo', 'Assets/Store.cs')], approved), /Independent files now identical/);
});

test('comments and nested types are ignored, literals retain whitespace and slash pairs', () => {
  const sample = file('Demo', 'Foo.cs', '/* class Fake {} */ class Foo { class Store {} string s = "// a b"; }');
  const second = file('Demo', 'Bar.cs', 'class Foo { class Store {} string s = "// ab"; }');
  assert.deepEqual([...sample.types], ['Foo']);
  assert.notEqual(sample.body, second.body);
  assert.doesNotThrow(() => verify([owner, sample], policy));
});

test('partial classes can span files, but not two projects', () => {
  const a = file('Demo', 'A.cs', 'partial class Features { int a; }');
  const b = file('Demo', 'B.cs', 'partial class Features { int b; }');
  assert.doesNotThrow(() => verify([a, b], policy));
  assert.throws(() => verify([a, file('Core', 'B.cs', 'partial class Features { int b; }')], policy),
    /Unexpected duplicate type:Features/);
});

test('an exported package is compared to its exact canonical path', () => {
  const canonical = [{ path: 'GGNetwork/Assets/Scripts/GGNetwork/HTTP/Raw/Store.cs', text: src }];
  const exported = { repo: 'GGNetwork', path: 'Transport/Runtime/Raw/Store.cs', text: src };
  assert.doesNotThrow(() => checkExports(canonical, [exported]));
  assert.throws(() => checkExports(canonical, [{ ...exported, text: src + ' ' }]), /export differs from owner/);
  assert.throws(() => checkExports([], [exported]), /export differs from owner/);
});
