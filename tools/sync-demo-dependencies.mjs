import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';
import { previewRelease } from './read-preview.mjs';
import { readDemoLock } from './read-demo-lock.mjs';
import { embeddedRelease, memoryPackages } from './memory-packages.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const demo = 'gonglei007/GGFramework-Demo';
const lockPath = 'unity_project/Packages/packages-lock.json';
const prefix = 'com.gonglei.ggframework.';
const host = 'demo';
const packageLabels = {
  core: ['Core 主包', 'GenerationScope · Pool'],
  'core.audio': ['GGAudio', 'AudioChannels'],
  'core.persistence': ['GGData Persistence', 'CompareExchangeTextFile'],
  'ggdata.config': ['GGData Config', 'ConfigTable'],
  'ggresource.groups': ['GGResource Groups', 'AcquireAsset · Inspect · ListenAsset'],
  'ggresource.nativebundles': ['GGResource Native AssetBundles', 'NativeBundleLoader'],
  'ggresource.versioning': ['GGResource Version Store', 'BundleVersionStore'],
  gghotupdate: ['GGHotUpdate', 'HotUpdateManager · UpdateClient'],
  'gghotupdate.editor': ['GGHotUpdate.Editor', 'ReleasePublisher'],
  'gghotupdate.tolua': ['GGHotUpdate.ToLua', 'ToLuaCode'],
  'gghotupdate.hybridclr': ['GGHotUpdate.HybridCLR', 'HybridCode'],
  gglua: ['GGLua', 'LuaPatches · LuaPatchSession'],
  'ggui.ugui': ['GGUI UGUI/TMP', 'UIHost.Initialize · UISystem'],
  'ggrendering.effects': ['GGRendering Effects', 'EffectPrefabLease'],
  'ggclient.startup': ['GGClient ClientStartup', 'StartupFlow'],
  'ggclient.runtime': ['GGClient ClientRuntime', 'GameClient · IClientContext · ClientScope'],
  'ggclient.flow': ['GGClient ClientFlow', 'ClientFlow · FlowStage.Context'],
  'ggclient.recovery': ['GGClient ClientRecovery', 'ClientRecovery · RetryPolicy'],
  'ggnetwork.transport': ['GGNetwork Transport', 'RawHttpClient · FileDownloadClient · RangeTransport'],
  'ggnetwork.outbox': ['GGNetwork Outbox', 'TryEnqueue · Resolve'],
  'ggnetwork.httpdns': ['GGNetwork HttpDNS', 'HttpDnsResolver'],
  'ggnetwork.websocket': ['GGNetwork WebSocket', 'RequestAsync · SubscribeJson'],
  'gguser.auth': ['GGUser Auth', 'GameServerSession · IGameServerTransport'],
  'gguser.auth.ggnetwork': ['GGUser GGNetwork 认证适配', 'GGNetworkGameServerTransport'],
  'gguser.session': ['GGUser Session', 'SessionLifecycle · SessionOperation'],
  'gguser.channels': ['GGUser Channels', 'ChannelSdkSession'],
  'gguser.startup': ['GGUser 可选启动适配', 'GameServerStartup'],
};

// Use the same proxy-aware HTTPS client as the snapshot check in CI.
const execute = promisify(execFile);
async function fetchContent(url, encoding = 'utf8') {
  const { stdout } = await execute('curl', [
    '--disable', '--proto', '=https', '--fail', '--silent', '--show-error',
    '--retry', '3', '--retry-all-errors', '--max-time', '25', '--', url,
  ], { encoding, maxBuffer: 8 * 1024 * 1024, timeout: 120_000 });
  return stdout;
}

const args = process.argv.slice(2);
const check = args[0] === '--check';
const local = check ? args.slice(1) : args;
if (local.length !== 0 && local.length !== 2) {
  throw new Error('Usage: node tools/sync-demo-dependencies.mjs [--check] [lock-file Demo-commit]');
}
let revision;
let text;
let trees;
if (local.length) {
  revision = local[1];
  text = readFileSync(local[0], 'utf8');
} else {
  ({ revision, text, trees } = readDemoLock());
}
if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error('Invalid Demo lock revision');
text = text.replaceAll('\r\n', '\n');

const lock = JSON.parse(text).dependencies;
const ids = Object.keys(lock).filter(id => id.startsWith(prefix)).sort();
if (!ids.length) throw new Error('Demo lock has no GGFramework packages');
const graphFile = '../architecture/demo-dependencies.json';
const previous = JSON.parse(readFileSync(new URL(graphFile, import.meta.url), 'utf8'));
const cachedPackages = new Map(previous.packages.map(pkg => [pkg.id, pkg]));
const framework = JSON.parse(readFileSync(new URL('../architecture/framework-architecture.json', import.meta.url)));
const root = process.env.GGFRAMEWORK_CHECKOUTS;
for (const [id, spec] of memoryPackages) {
  if (lock[id]?.source !== 'embedded') throw new Error('Missing embedded package: ' + id);
  packageLabels[id.slice(prefix.length)] = [spec.repo + ' Memory', spec.api];
}
const semver = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

async function packageRelease(id, entry) {
  if (entry.source === 'embedded') {
    const spec = memoryPackages.get(id);
    const owner = framework.packages.find(pkg => pkg.id === id);
    if (!spec || !owner?.tree) throw new Error('Unknown embedded package: ' + id);
    const path = spec.folder + '/package.json';
    const tree = root ? (await execute('git', ['-C', join(root, 'GGFramework-Demo'),
      'rev-parse', revision + ':' + spec.folder])).stdout.trim() : trees?.get(spec.folder);
    if ((root || !local.length) && tree !== owner.tree)
      throw new Error('Embedded directory differs from pinned owner: ' + id);
    const contents = root ? (await execute('git', ['-C', join(root, 'GGFramework-Demo'),
      'show', revision + ':' + path])).stdout
      : await fetchContent('https://raw.githubusercontent.com/' + demo + '/' + revision + '/' + path);
    return embeddedRelease(id, entry, revision, JSON.parse(contents), owner);
  }
  if (entry.source === 'local-tarball') {
    return previewRelease(id, entry, revision, url => fetchContent(url, 'buffer'));
  }
  if (entry.source === 'registry' && semver.test(entry.version)) {
    return { packageVersion: entry.version, commitUrl: '', manifestUrl: '' };
  }
  if (entry.source !== 'git' || !/^[0-9a-f]{40}$/.test(entry.hash)) {
    throw new Error(`No pinned package version source for ${id} (${entry.source})`);
  }
  const url = new URL(entry.version.replace(/^git\+/, ''));
  const repo = url.pathname.match(/^\/([\w.-]+\/[\w.-]+)\.git$/)?.[1];
  const folder = url.searchParams.get('path') || '/';
  const parts = folder.split('/').filter(Boolean);
  if (url.origin !== 'https://github.com' || !repo || !folder.startsWith('/') ||
      parts.some(part => part === '.' || part === '..' || part.includes('\\'))) {
    throw new Error(`Unsupported Git manifest path for ${id}`);
  }
  const path = [...parts, 'package.json'].map(encodeURIComponent).join('/');
  const rawUrl = `https://raw.githubusercontent.com/${repo}/${entry.hash}/${path}`;
  const manifestUrl = `https://github.com/${repo}/blob/${entry.hash}/${path}`;
  const commitUrl = `https://github.com/${repo}/commit/${entry.hash}`;
  const cached = cachedPackages.get(id);
  if (!check && cached?.manifestUrl === manifestUrl && semver.test(cached.packageVersion)) {
    return { packageVersion: cached.packageVersion, commitUrl, manifestUrl };
  }
  // Before publication, verify the exact candidate objects from isolated checkouts.
  if (root && !/^gonglei007\/GGFramework-[A-Za-z]+$/.test(repo)) throw new Error('Unexpected repo ' + repo);
  const manifest = JSON.parse(root
    ? (await execute('git', ['-C', join(root, repo.split('/')[1]), 'show',
      entry.hash + ':' + [...parts, 'package.json'].join('/')])).stdout
    : await fetchContent(rawUrl));
  if (manifest.name !== id || typeof manifest.version !== 'string' || !semver.test(manifest.version)) {
    throw new Error(`Invalid pinned manifest for ${id}: ${manifestUrl}`);
  }
  return { packageVersion: manifest.version, commitUrl, manifestUrl };
}

const packages = await Promise.all(ids.map(async id => {
  const entry = lock[id];
  if (!/^[a-z0-9._-]+$/.test(id) || !Number.isInteger(entry.depth) || entry.depth < 0 ||
      typeof entry.version !== 'string' || typeof entry.dependencies !== 'object' ||
      entry.dependencies === null || Array.isArray(entry.dependencies)) {
    throw new Error(`Invalid Demo lock record for ${id}`);
  }
  const suffix = id.slice(prefix.length);
  const [label, api = ''] = Object.hasOwn(packageLabels, suffix) ? packageLabels[suffix] : [suffix];
  const version = entry.version;
  const pin = entry.source === 'git' ? version.split('#')[1] || entry.hash || '' : version;
  return { id, label, api, version, pin: /^[0-9a-f]{40}$/.test(pin) ? pin.slice(0, 7) : pin,
    revision: entry.source === 'git' ? entry.hash : '', direct: entry.depth === 0, ...await packageRelease(id, entry) };
}));
const edges = [];
for (const pkg of packages) {
  if (pkg.direct) edges.push({ from: host, to: pkg.id, kind: 'host' });
  const dependencies = lock[pkg.id].dependencies;
  for (const to of Object.keys(dependencies).filter(id => id.startsWith(prefix)).sort()) {
    if (!ids.includes(to) || typeof dependencies[to] !== 'string' || !/^[0-9A-Za-z.+-]+$/.test(dependencies[to])) {
      throw new Error(`Invalid framework dependency ${pkg.id} -> ${to}`);
    }
    edges.push({ from: pkg.id, to, kind: 'package', version: dependencies[to] });
  }
}
if (!edges.some(edge => edge.kind === 'host')) throw new Error('Demo lock has no direct GGFramework packages');

const source = `https://github.com/${demo}/blob/${revision}/${lockPath}`;
const graph = { revision, source, lockSha256: createHash('sha256').update(text).digest('hex'), packages, edges };
const json = JSON.stringify(graph, null, 2);
const names = new Map([[host, 'Demo'], ...packages.map(({ id }, i) => [id, `P${i}`])]);
const escapeLabel = value => value.replaceAll(/[\r\n]/g, ' ').replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = value => `\`${value}\``;
const lockLink = `锁文件快照 [${code(revision.slice(0, 7))}](${source})`;
const displayRelease = ({ packageVersion, revision }) => [packageVersion, revision.slice(0, 7)].filter(Boolean).join(' · ');
const repositories = new Map();
for (const pkg of packages) {
  const repo = pkg.commitUrl ? new URL(pkg.commitUrl).pathname.split('/')[2] : '注册表包';
  if (!repositories.has(repo)) repositories.set(repo, []);
  repositories.get(repo).push(pkg);
}
const groups = [...repositories].map(([repo, members], i) => {
  const group = `Repo${i}`;
  const moduleName = repo.replace(/^GGFramework-/, '');
  const nodes = members.map(pkg => {
    const name = pkg.label.startsWith(moduleName + ' ') ? pkg.label.slice(moduleName.length + 1) : pkg.label;
    const lines = [name, displayRelease(pkg), ...pkg.api.split(' · ')].filter(Boolean).map(escapeLabel);
    return `        ${names.get(pkg.id)}["${lines.join('<br/>')}"]:::frameworkPackage`;
  });
  return { group, lines: [`    subgraph ${group}["${escapeLabel(repo)}"]`, ...nodes, '    end'] };
});
const mermaid = [
  lockLink,
  '',
  '\`\`\`mermaid',
  '---',
  'config:',
  '  flowchart:',
  '    nodeSpacing: 18',
  '    rankSpacing: 24',
  '    diagramPadding: 8',
  '    padding: 8',
  '---',
  'flowchart TB',
  '    Demo["GGFramework-Demo<br/>Unity 宿主"]:::demoHost',
  ...groups.flatMap(group => group.lines),
  '',
  ...edges.map(({ from, to, kind, version }) =>
    `    ${names.get(from)} ${kind === 'host' ? '-.->' : `-->|"${escapeLabel(version)}"|`} ${names.get(to)}`),
  '',
  '    classDef demoHost fill:#194a76,stroke:#102f4c,stroke-width:2px,color:#fff',
  '    classDef frameworkPackage fill:#e5f5f0,stroke:#28746c,color:#172f38',
  ...groups.map(({ group }) => `    style ${group} fill:#f3f6fb,stroke:#7b8da3,color:#273954`),
  '    linkStyle default stroke:#647c93,stroke-width:1.35px',
  '\`\`\`',
].join('\n');

const matrix = [
  lockLink,
  '',
  ...(packages.some(pkg => pkg.archiveSha256)
    ? ['本地预览包的版本取自 Demo 固定提交的 tgz 内部清单，提交列指向 Demo。包摘要见[依赖快照](demo-dependencies.json)。', ''] : []),
  '| 包 | UPM 包 ID | 解析版本 | 锁定提交 | 安装方式 |',
  '| --- | --- | --- | --- | --- |',
  ...packages.map(pkg => {
    const version = code(pkg.packageVersion);
    const sha = pkg.revision ? code(pkg.revision.slice(0, 7)) : '—';
    const install = pkg.embedded ? 'Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-' +
      memoryPackages.get(pkg.id).repo + '/tree/' + pkg.ownerRevision + '/Memory~)' :
      (pkg.direct ? '直接安装' : '传递依赖') + (pkg.archiveSha256 ? ' · 本地预览包' : '');
    const tag = pkg.revision && /^(?:[a-z0-9-]+-)?v\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(pkg.pin) ? ' · ' + code(pkg.pin) : '';
    return `| ${pkg.label} | ${code(pkg.id)} | ${pkg.manifestUrl ? `[${version}](${pkg.manifestUrl})` : version} | ${pkg.commitUrl ? `[${sha}](${pkg.commitUrl})` : sha} | ${install}${tag} |`;
  }),
].join('\n');

function replaceBlock(file, contents, block = 'demo-dependencies', input) {
  const existing = input ?? readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const start = `<!-- ${block}:start -->`;
  const end = `<!-- ${block}:end -->`;
  const from = existing.indexOf(start);
  const to = existing.indexOf(end);
  if (from < 0 || to < from || from !== existing.lastIndexOf(start) || to !== existing.lastIndexOf(end)) {
    throw new Error(`Expected one ${block} block in ${file}`);
  }
  return existing.slice(0, from) + [start, contents, end].join('\n') + existing.slice(to + end.length);
}

const core = packages.find(pkg => pkg.id === prefix + 'core');
if (!core) throw new Error('Demo lock has no Core package');
const coreSummary = `Demo 锁定 [Core v${core.packageVersion}](${core.manifestUrl || source})，由 UPM 自动安装。`;
const readme = replaceBlock('../README.md', mermaid);

const html = `<script id="demo-dependencies" type="application/json">\n${json.replaceAll('<', '\\u003c')}\n</script>`;
const output = new Map([
  ['../README.md', replaceBlock('../README.md', coreSummary, 'demo-core', readme)],
  ['../architecture/ggframework-architecture.html', replaceBlock('../architecture/ggframework-architecture.html', html)],
  ['../architecture/dependency-graph.md', replaceBlock('../architecture/dependency-graph.md', matrix)],
  [graphFile, json + '\n'],
]);
for (const [file, content] of output) {
  const target = new URL(file, import.meta.url);
  if (check) {
    if (readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== content) {
      throw new Error(`Generated dependency data is stale: ${file}`);
    }
  } else {
    writeFileSync(target, content);
  }
}
console.log(`Demo ${revision.slice(0, 7)}: ${packages.length} packages, ${edges.length} relations`);
