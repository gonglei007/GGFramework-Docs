import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const demo = 'gonglei007/GGFramework-Demo';
const lockPath = 'unity_project/Packages/packages-lock.json';
const prefix = 'com.gonglei.ggframework.';
const host = 'demo';
const packageLabels = {
  core: ['Core 主包', 'GenerationScope · Pool'],
  'core.audio': ['Core Audio'],
  'core.persistence': ['Core Persistence'],
  'ggresource.groups': ['GGResource Groups', 'ResourceGroups.Listen'],
  'ggresource.nativebundles': ['GGResource Native AssetBundles'],
  'ggresource.versioning': ['GGResource Version Store'],
  'ggui.ugui': ['GGUI UGUI/TMP', 'UIHost · UISystem'],
  'ggrendering.effects': ['GGRendering Effects', 'EffectPrefabLease'],
  'ggnetwork.transport': ['GGNetwork Transport', 'RawHttpClient · FileDownloadClient'],
  'ggnetwork.httpdns': ['GGNetwork HttpDNS', 'HttpDnsResolver'],
  'ggnetwork.websocket': ['GGNetwork WebSocket'],
  'gguser.auth': ['GGUser Auth', 'GameServerSession · IGameServerTransport'],
  'gguser.auth.ggnetwork': ['GGUser GGNetwork 认证适配', 'GGNetworkGameServerTransport'],
  'gguser.channels': ['GGUser Channels', 'ChannelSdkSession'],
};

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

const args = process.argv.slice(2);
const check = args[0] === '--check';
const local = check ? args.slice(1) : args;
if (local.length !== 0 && local.length !== 2) {
  throw new Error('Usage: node tools/sync-demo-dependencies.mjs [--check] [lock-file Demo-commit]');
}
let revision;
let text;
if (local.length) {
  revision = local[1];
  text = readFileSync(local[0], 'utf8');
} else {
  const query = new URLSearchParams({ sha: 'main', path: lockPath, per_page: '1' });
  const commits = JSON.parse(await fetchText(`https://api.github.com/repos/${demo}/commits?${query}`));
  revision = commits[0]?.sha;
}
if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error('Invalid Demo lock revision');
text ??= await fetchText(`https://raw.githubusercontent.com/${demo}/${revision}/${lockPath}`);
text = text.replaceAll('\r\n', '\n');

const lock = JSON.parse(text).dependencies;
const ids = Object.keys(lock).filter(id => id.startsWith(prefix)).sort();
if (!ids.length) throw new Error('Demo lock has no GGFramework packages');
const packages = ids.map(id => {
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
    revision: entry.hash ?? '', direct: entry.depth === 0 };
});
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
const mermaid = [
  `锁文件快照 [\`${revision.slice(0, 7)}\`](${source})`,
  '',
  '\`\`\`mermaid',
  'flowchart LR',
  '    Demo["GGFramework-Demo"]',
  ...packages.map(({ id, label, api, pin }) => `    ${names.get(id)}["${[label, pin, api].filter(Boolean).map(escapeLabel).join('<br/>')}"]`),
  '',
  ...edges.map(({ from, to, kind, version }) =>
    `    ${names.get(from)} ${kind === 'host' ? '-.->' : `-->|"${escapeLabel(version)}"|`} ${names.get(to)}`),
  '\`\`\`',
].join('\n');

function replaceBlock(file, contents) {
  const existing = readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const pattern = /<!-- demo-dependencies:start -->\n[\s\S]*?\n<!-- demo-dependencies:end -->/g;
  if ([...existing.matchAll(pattern)].length !== 1) throw new Error(`Expected one generated block in ${file}`);
  return existing.replace(pattern, () => `<!-- demo-dependencies:start -->\n${contents}\n<!-- demo-dependencies:end -->`);
}

const html = `<script id="demo-dependencies" type="application/json">\n${json.replaceAll('<', '\\u003c')}\n</script>`;
const output = new Map([
  ['../README.md', replaceBlock('../README.md', mermaid)],
  ['../architecture/ggframework-architecture.html', replaceBlock('../architecture/ggframework-architecture.html', html)],
  ['../architecture/demo-dependencies.json', json + '\n'],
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
