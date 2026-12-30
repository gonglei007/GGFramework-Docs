import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { memoryPackages, memoryManifest } from './memory-packages.mjs';

const sources = JSON.parse(readFileSync(new URL('../architecture/framework-sources.json', import.meta.url), 'utf8'));
const args = process.argv.slice(2);
const check = args[0] === '--check';
const parent = args[check ? 1 : 0] ?? fileURLToPath(new URL('../..', import.meta.url));
const family = 'com.gonglei.ggframework.';
const packages = [];
const hosts = [];
const repositories = [];
const entryPoints = {
  core: 'GenerationScope',
  'core.audio': 'AudioChannels',
  'core.persistence': 'CompareExchangeTextFile',
  'core.securestorage': 'SecureDirectory',
  'ggdata.config': 'ConfigTable',
  'ggresource.groups': 'AcquireAsset',
  'ggresource.loading': 'GroupedAssetLoader',
  'ggresource.nativebundles': 'NativeBundleLoader',
  'ggresource.versioning': 'BundleVersionStore',
  gghotupdate: 'HotUpdateManager',
  'gghotupdate.editor': 'ReleasePublisher',
  'gghotupdate.tolua': 'ToLuaCode',
  'gghotupdate.hybridclr': 'HybridCode',
  gglua: 'LuaPatches',
  'ggnetwork.transport': 'RawHttpClient',
  'ggnetwork.httpdns': 'HttpDnsResolver',
  'ggnetwork.websocket': 'WebSocketPomeloClient',
  'ggnetwork.outbox': 'DurableOutbox',
  'ggui.ugui': 'UIHost',
  'gguser.auth': 'GameServerSession',
  'gguser.auth.ggnetwork': 'GGNetworkGameServerTransport',
  'gguser.channels': 'ChannelSdkSession',
  'gguser.startup': 'GameServerStartup',
  'gguser.session': 'SessionLifecycle',
  'ggrendering.effects': 'EffectPlayer',
  'ggclient.startup': 'StartupFlow',
  'ggclient.runtime': 'GameClient',
  'ggclient.flow': 'ClientFlow',
  'ggclient.recovery': 'ClientRecovery',
};

function remote(repo, sha, path) {
  return `https://github.com/gonglei007/GGFramework-${repo}/blob/${sha}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

for (const { repo, sha, exports = [], host, asm, testHost } of sources) {
  const git = (...args) => execFileSync('git', ['-C', join(parent, 'GGFramework-' + repo), ...args], { encoding: 'utf8', maxBuffer: 10_000_000 });
  const tree = rev => git('ls-tree', '-r', '--name-only', rev).trim().split(/\r?\n/);
  const parse = (rev, path) => JSON.parse(git('show', rev + ':' + path).replace(/^\uFEFF/, ''));
  const readAsm = (rev, path) => {
    const assembly = parse(rev, path);
    return { name: assembly.name, references: assembly.references ?? [], source: remote(repo, rev, path) };
  };
  const files = tree(sha);
  repositories.push({ repo, sha });
  // A release export can also be present on main. Keep its tagged revision and assembly layout.
  const manifests = new Map(files.filter(path => path === 'package.json' || path.endsWith('/package.json'))
    .map(path => [path, { path, sha }]));
  for (const entry of exports) manifests.set(entry.path, { sha, ...entry });
  for (const entry of manifests.values()) {
    const manifest = parse(entry.sha, entry.path);
    if (!manifest.name.startsWith(family)) continue;
    const base = dirname(entry.path) === '.' ? '' : dirname(entry.path).replaceAll('\\', '/') + '/';
    const folder = entry.sourceFolder ?? base + (entry.assemblyFolder ?? 'Runtime') + '/';
    const assemblyFiles = entry.assemblyPath ? [entry.assemblyPath] :
      (entry.sha === sha ? files : tree(entry.sha)).filter(path => path.startsWith(folder) && path.endsWith('.asmdef'));
    const memory = memoryPackages.get(manifest.name);
    if (entry.path === memoryManifest || memory) {
      if (memory?.repo !== repo || entry.path !== memoryManifest || folder !== 'Memory~/' ||
          assemblyFiles.length !== 1 || readAsm(entry.sha, assemblyFiles[0]).name !== 'GGFramework.' + repo + '.Memory')
        throw new Error('Unexpected memory package layout in ' + repo);
    }
    const api = memory?.api ?? entryPoints[manifest.name.slice(family.length)];
    const declaration = `(class|struct|interface|enum) ${api}([[:space:]<:{]|$)|[[:space:]]public .* ${api}\\(`;
    const apiPath = api && git('grep', '-l', '-E', '-e', declaration, entry.sha, '--', folder)
      .split(/\r?\n/).map(line => line.slice(entry.sha.length + 1)).find(path => path.endsWith('.cs'));
    if (api && !apiPath) throw new Error('Framework entry point not found: ' + api);
    const members = { DurableOutbox: 'TryEnqueue', ClientFlow: 'FlowStage.Context', WebSocketPomeloClient: 'RequestAsync', UIHost: 'Initialize', AcquireAsset: 'Inspect' };
    const member = members[api];
    if (member && !git('show', entry.sha + ':' + apiPath).includes(member.split('.').pop()))
      throw new Error('Missing public entry point: ' + member);
    packages.push({
      id: manifest.name, label: manifest.displayName || manifest.name, repo, revision: entry.sha, tag: entry.tag || '',
      version: manifest.version, unity: manifest.unity || '', dependencies: manifest.dependencies ?? {},
      manifest: remote(repo, entry.sha, entry.path),
      ...(memory ? { tree: git('rev-parse', entry.sha + ':Memory~').trim() } : {}),
      assemblies: assemblyFiles.map(path => readAsm(entry.sha, path)),
      ...(apiPath ? { api: { name: member ? api + ' · ' + member : api, source: remote(repo, entry.sha, apiPath) } } : {}),
    });
  }
  if (host) {
    const manifest = parse(sha, host);
    hosts.push({
      id: 'host:' + repo, label: repo + (testHost ? ' 回归宿主' : ' 完整工程'), repo, testHost: Boolean(testHost),
      manifest: remote(repo, sha, host), dependencies: manifest.dependencies,
      assemblies: asm ? [readAsm(sha, asm)] : [],
    });
  }
}

const byId = new Map(packages.map(pkg => [pkg.id, pkg]));
if (byId.size !== packages.length) throw new Error('Duplicate first-party package ID');
const byAssembly = new Map();
for (const unit of [...packages, ...hosts]) {
  for (const assembly of unit.assemblies) {
    if (byAssembly.has(assembly.name)) throw new Error('Ambiguous assembly: ' + assembly.name);
    byAssembly.set(assembly.name, unit.id);
  }
}
const relations = [];
for (const unit of [...packages, ...hosts]) {
  const kind = unit.id.startsWith('host:') ? 'host' : 'package';
  for (const [target, declaration] of Object.entries(unit.dependencies)) {
    if (target.startsWith(family) && !byId.has(target)) throw new Error('Missing first-party package: ' + target);
    relations.push({ from: unit.id, to: target, kind, declaration, source: unit.manifest });
  }
  for (const assembly of unit.assemblies) {
    for (const reference of assembly.references) {
      relations.push({ from: unit.id, to: byAssembly.get(reference) ?? reference, kind: 'assembly', declaration: reference, source: assembly.source });
    }
  }
}

const graph = { repositories, packages, hosts, relations };
const json = JSON.stringify(graph, null, 2);
const ids = new Map([...packages, ...hosts].map(({id}, i) => [id, 'F'+i]));
function mermaidEdge(edge) {
  let arrow = '-.->';
  if (edge.kind === 'package') {
    const declared = edge.declaration;
    arrow = declared === byId.get(edge.to).version ? '-->' : `-->|"声明 ${declared}"|`;
  }
  return `    ${ids.get(edge.from)} ${arrow} ${ids.get(edge.to)}`;
}
const layout = [
  '\x60\x60\x60mermaid', '---', 'config:', '  flowchart:', '    diagramPadding: 8', '---', 'flowchart TB',
  ...repositories.flatMap(({repo}, index) => {
    const group = [...packages, ...hosts].filter(unit => unit.repo === repo);
    return [`    subgraph Repo${index}["GGFramework-${repo}"]`,
      ...group.map(unit => {
        const label = unit.version ? [unit.id.slice(family.length), unit.version, unit.api?.name].filter(Boolean).join('<br/>') : unit.label;
        return `        ${ids.get(unit.id)}["${label}"]:::${unit.version ? 'packageNode' : 'hostNode'}`;
      }), '    end'];
  }),
  ...relations.filter(edge => edge.kind !== 'assembly' && ids.has(edge.to)).map(mermaidEdge),
  '    classDef packageNode fill:#e5f5f0,stroke:#28746c,color:#172f38',
  '    classDef hostNode fill:#194a76,stroke:#102f4c,color:#fff',
  ...repositories.map((_, index) => `    style Repo${index} fill:#f3f6fb,stroke:#7b8da3,color:#273954`),
  '    linkStyle default stroke:#647c93,stroke-width:1.35px',
  '\x60\x60\x60',
].join('\n');

const linked = (title, source) => `[${title}](${source})`;
const cell = items => items.length ? items.join('<br>') : '—';
const pinLabel = declaration => declaration.includes('#') ? declaration.split('#').at(-1) : declaration;
const matrix = [
  '| 包 ID | 版本与源码基线 | 包声明的依赖 | 包程序集 | 关键入口 |',
  '| --- | --- | --- | --- | --- |',
  ...packages.map(pkg => `| ${pkg.id} | ${linked(pkg.version + ' · ' + (pkg.tag || pkg.revision.slice(0, 7)), pkg.manifest)} | ${cell(Object.entries(pkg.dependencies).map(([id, version]) => id + ' @ ' + version))} | ${cell(pkg.assemblies.map(asm => linked(asm.name, asm.source)))} | ${pkg.api ? linked(pkg.api.name, pkg.api.source) : '—'} |`),
  '',
  '| Unity 宿主 | 已声明的框架包 | 清单与主要程序集 |',
  '| --- | --- | --- |',
  ...hosts.map(host => `| ${host.label} | ${cell(Object.entries(host.dependencies).filter(([id]) => id.startsWith(family)).map(([id, val]) => id + ' · ' + pinLabel(val)))} | ${[linked('manifest.json', host.manifest), ...host.assemblies.map(asm => linked(asm.name, asm.source))].join('<br>')} |`),
].join('\n');

function block(path, text) {
  const original = readFileSync(new URL(path, import.meta.url), 'utf8').replaceAll('\r\n','\n');
  const pattern = /<!-- framework-architecture:start -->\n[\s\S]*?\n<!-- framework-architecture:end -->/g;
  if ([...original.matchAll(pattern)].length !== 1) throw new Error('Missing or duplicate block: ' + path);
  return original.replace(pattern, () => '<!-- framework-architecture:start -->\n' + text + '\n<!-- framework-architecture:end -->');
}
const output = new Map([
  ['../README.md', block('../README.md', layout)],
  ['../architecture/framework-inventory.md', block('../architecture/framework-inventory.md', matrix)],
  ['../architecture/ggframework-architecture.html', block('../architecture/ggframework-architecture.html',
    '<script id="framework-architecture" type="application/json">\n' + JSON.stringify(graph).replaceAll('<','\\u003c') + '\n</script>')],
  ['../architecture/framework-architecture.json', json + '\n'],
]);
for (const [path, content] of output) {
  const file = new URL(path, import.meta.url);
  if (check) {
    if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== content) throw new Error('Stale generated framework data: ' + path);
  } else {
    writeFileSync(file, content);
  }
}
console.log(`${repositories.length} framework repos, ${packages.length} packages, ${hosts.length} Unity hosts, ${relations.length} declarations`);
