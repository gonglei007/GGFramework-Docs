// P2-04 compares tracked C# in ten repositories. Never reads local working files.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { memoryManifest, memoryPackages } from './memory-packages.mjs';

const json = name => JSON.parse(readFileSync(new URL('../architecture/' + name + '.json', import.meta.url)));
const digest = text => createHash('sha256').update(text).digest('hex');
const maxBuffer = 80 * 1024 * 1024;

export function readTree(parent, repo, revision, folder = '') {
  assert.match(repo, /^(?:Core|GG[A-Za-z]+|Demo)$/);
  assert.match(revision, /^(?:[a-f0-9]{40}|HEAD)$/);
  const cwd = join(parent, 'GGFramework-' + repo);
  const tree = execFileSync('git', ['ls-tree', '-rz', '--full-tree', revision, '--', ...(folder ? [folder] : [])],
    { cwd, maxBuffer, encoding: 'utf8' });
  const files = tree.split('\0').filter(row => /\.cs$/i.test(row)).map(row => {
    const match = /^100(?:644|755) blob ([0-9a-f]+)\t(.+)$/s.exec(row);
    assert.ok(match, 'Expected a regular Git blob: ' + row);
    return { repo, oid: match[1], path: match[2] };
  });
  assert.ok(files.length, 'No C# sources: ' + repo + ' ' + revision + ' ' + folder);
  // Batch by blob ID, so paths with spaces, UTF-8 or leading dashes need no shell quoting.
  const blobs = execFileSync('git', ['cat-file', '--batch'], {
    cwd, maxBuffer, input: files.map(f => f.oid + '\n').join(''),
  });
  let offset = 0;
  for (const file of files) {
    const end = blobs.indexOf(10, offset);
    const [id, kind, size] = blobs.toString('ascii', offset, end).split(' ');
    assert.equal(id, file.oid);
    assert.equal(kind, 'blob');
    offset = end + 1 + Number(size);
    assert.equal(blobs[offset], 10);
    file.text = blobs.toString('utf8', end + 1, offset++).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  }
  return files;
}

// Conservative lexical comparison, not a compiler. Keep quoted literals intact, ignore
// comments/formatting and index top-level declarations across namespace changes.
export function fingerprint({ repo, path, text }) {
  const tokens = text.match(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|@"(?:[^"]|"")*"|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[\p{L}_\d]+|\S/gu) ?? [];
  const code = tokens.filter(t => !t.startsWith('//') && !t.startsWith('/*'));
  const types = new Set();
  let depth = 0;
  let namespaceDepth = 0;
  const partial = new Set();
  for (let i = 0; i < code.length; i++) {
    if (code[i] === 'namespace') {
      while (i < code.length && !['{', ';'].includes(code[i])) i++;
      namespaceDepth = code[i] === '{' ? ++depth : depth;
    } else if (code[i] === '{') depth++;
    else if (code[i] === '}') namespaceDepth = Math.min(namespaceDepth, --depth);
    else if (depth === namespaceDepth && ['class', 'interface', 'struct', 'enum', 'record'].includes(code[i])) {
      if (code[i] === 'record' && ['class', 'struct'].includes(code[i+1])) continue;
      if (/^[\p{L}_]/u.test(code[i+1] ?? '') && code[i+1] !== 'where') {
        types.add(code[i+1]);
        if (code[i-1] === 'partial') partial.add(code[i+1]);
      }
    }
  }
  // Compare all files by tokens, even copies placed inside third-party directories.
  // Names alone are not evidence of copying between different third-party libraries.
  const vendor = /\/Assets\/(?:LocalPackages|Plugins|LuaGame\/ToLua)\//.test(path) ||
    path === 'GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/Runtime/SimpleJson/SimpleJson.cs';
  const shape = code.length >= 80 && types.size === 1
    ? digest(code.map(t => types.has(t) ? '@self' : t).join('\0')) : null;
  const project = path.split(/\/(?:Assets|Runtime|Editor)\//)[0];
  const scope = project === path ? posix.dirname(path) : project;
  return { id: repo + '/' + path, repo, vendor, filename: posix.basename(path), project: scope, types, partial,
    body: code.length ? digest(code.join('\0')) : null, shape, sha256: digest(text) };
}

export function collisions(files) {
  const index = new Map();
  function add(key, item) {
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(item);
  }
  for (const f of files) {
    if (f.body) add('body:' + f.body, f);
    if (f.shape) add('shape:' + f.shape, f);
    if (!f.vendor) {
      add('file:' + f.filename, f);
      for (const type of f.types) add('type:' + type, f);
    }
  }
  const hits = new Map();
  for (const [key, group] of index) {
    if (group.length < 2 || group.every(f => f.vendor)) continue;
    // A partial class split across scripts within one project isn't a duplicate.
    if (key.startsWith('type:') && group.every(f => f.partial.has(key.slice(5)) &&
      f.repo === group[0].repo && f.project === group[0].project)) continue;
    const paths = group.map(f => f.id).sort();
    const id = JSON.stringify(paths);
    if (!hits.has(id)) hits.set(id, { paths, reasons: [] });
    hits.get(id).reasons.push(key);
  }
  return [...hits.values()];
}

export function verify(files, reviewed) {
  const byId = new Map(files.map(f => [f.id, f]));
  const errors = [];
  const permitted = new Map();
  const families = [];
  const assigned = new Set();
  for (const { source, consumers } of reviewed.legacy) {
    if (!byId.has(source)) errors.push('Missing canonical source: ' + source);
    for (const [id, expected] of Object.entries(consumers)) {
      const actual = byId.get(id)?.sha256;
      if (actual !== expected) errors.push('Legacy copy changed: ' + id + ' (' + (actual ?? 'removed') + '), review against ' + source);
    }
    const paths = [source, ...Object.keys(consumers)].sort();
    for (const path of paths) {
      assert.ok(!assigned.has(path), 'Two copy owners or duplicate registration: ' + path);
      assigned.add(path);
    }
    families.push(new Set(paths));
    permitted.set(JSON.stringify(paths), 'legacy');
  }
  for (const ids of reviewed.independent) {
    const key = JSON.stringify([...ids].sort());
    assert.ok(!permitted.has(key), 'Duplicate review: ' + key);
    permitted.set(key, 'independent');
  }
  const hits = collisions(files).filter(({ paths }) =>
    // Two consumers can be identical to each other yet differ from their common upstream.
    !families.some(group => paths.length < group.size && paths.every(p => group.has(p))));
  for (const { paths, reasons } of hits) {
    const key = JSON.stringify(paths);
    const kind = permitted.get(key);
    if (!permitted.delete(key)) errors.push('Unexpected duplicate ' + reasons.join(', ') + ':\n  ' + paths.join('\n  '));
    else if (kind === 'independent' && reasons.some(r => /^(body|shape):/.test(r)))
      errors.push('Independent files now identical: ' + key);
  }
  for (const key of permitted.keys()) errors.push('Stale copy review: ' + key);
  if (errors.length) throw new Error(errors.join('\n'));
  return hits;
}

const exportsToSources = {
  'Transport/Runtime/': 'GGNetwork/Assets/Scripts/GGNetwork/HTTP/',
  'HttpDNS/Runtime/': 'GGNetwork/Assets/Scripts/GGNetwork/HTTPDNS/Runtime/',
  'UGUI/Runtime/': 'GGUI/Assets/Scripts/GGUI/',
};

export function checkExports(sources, exported) {
  const byPath = new Map(sources.map(f => [f.path, f.text]));
  for (const file of exported) {
    const prefix = Object.keys(exportsToSources).find(p => file.path.startsWith(p));
    const canonical = prefix ? exportsToSources[prefix] + file.path.slice(prefix.length) : file.path;
    if (byPath.get(canonical) !== file.text)
      throw new Error(file.repo + ' export differs from owner: ' + file.path + ' -> ' + canonical);
  }
}

function directoryId(parent, repo, revision, path) {
  const row = execFileSync('git', ['-C', join(parent, 'GGFramework-' + repo),
    'ls-tree', revision, '--', path], { encoding: 'utf8' }).trim();
  const match = /^040000 tree ([a-f0-9]{40})\t(.+)$/.exec(row);
  assert.ok(match && match[2] === path, 'Missing package directory: ' + repo + '/' + path);
  return match[1];
}

// Compare Git trees including native plugins, manifests, metadata and file modes.
// Only collapse a verified distribution into its owner; that owner remains in the global scan.
export function checkMemoryMirrors(parent, sources, heads, tree = directoryId) {
  const demo = sources.find(s => s.repo === 'Demo');
  const folders = [];
  for (const { repo, folder } of memoryPackages.values()) {
    const source = sources.find(s => s.repo === repo);
    const entries = source?.exports?.filter(e => e.path === memoryManifest);
    assert.equal(entries?.length, 1, 'Expected one memory owner in ' + repo);
    const owner = tree(parent, repo, heads ? 'HEAD' : entries[0].sha, 'Memory~');
    const mirror = tree(parent, 'Demo', heads ? 'HEAD' : demo.sha, folder);
    assert.equal(mirror, owner, 'Demo/' + folder + ' differs from ' + repo + '/Memory~');
    folders.push(folder + '/');
  }
  return folders;
}

export function scanSources(parent, sources, heads, read = readTree, tree = directoryId) {
  const files = [];
  let mirrors = 0;
  const embedded = sources.some(s => s.repo === 'Demo') ? checkMemoryMirrors(parent, sources, heads, tree) : [];
  for (const { repo, sha, exports = [] } of sources) {
    const current = read(parent, repo, heads ? 'HEAD' : sha);
    const memory = exports.find(e => e.path === memoryManifest);
    const separate = !heads && memory && memory.sha !== sha;
    for (const f of current) {
      if (repo === 'Demo' && embedded.some(folder => f.path.startsWith(folder))) {
        mirrors++;
        continue;
      }
      if (!separate || !f.path.startsWith('Memory~/')) files.push(fingerprint(f));
    }
    if (heads) continue;
    for (const entry of exports) {
      if (entry.sha === sha) continue;
      const published = read(parent, repo, entry.sha, posix.dirname(entry.path));
      if (entry.path === memoryManifest) {
        files.push(...published.map(fingerprint));
        continue;
      }
      checkExports(current, published);
      mirrors += published.length;
    }
  }
  return { files, mirrors };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true,
    options: { heads: { type: 'boolean' }, demo: { type: 'string' } } });
  assert.ok(positionals.length === 1 && !(values.heads && values.demo),
    'Usage: node tools/check-source-copies.mjs [--heads | --demo SHA] <parent>');
  const [parent] = positionals;
  const sources = json('framework-sources');
  sources.push({ repo: 'Demo', sha: values.demo ?? json('demo-dependencies').revision });
  const { files, mirrors } = scanSources(parent, sources, values.heads);
  const policy = json('source-copies');
  const hits = verify(files, policy);
  const byId = new Map(files.map(f => [f.id, f]));
  const consumers = policy.legacy.flatMap(({ source, consumers }) => Object.entries(consumers)
    .map(([, hash]) => byId.get(source).sha256 === hash));
  console.log(sources.length + ' repos, ' + files.length + ' C# files (' + files.filter(f => f.vendor).length +
    ' vendor), ' + mirrors + ' mirrored files checked, ' + hits.length + ' reviewed groups, ' +
    consumers.length + ' legacy files (' + consumers.filter(Boolean).length + ' matching source), no unexpected copies');
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
