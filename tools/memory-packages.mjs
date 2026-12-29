import assert from 'node:assert/strict';

// Only these nine packages are distributed as source mirrors in Demo.
export const memoryPackages = new Map([
  'Core', 'GGAudio', 'GGClient', 'GGData', 'GGNetwork', 'GGRendering', 'GGResource', 'GGUI', 'GGUser',
].map(repo => {
  const id = 'com.gonglei.ggframework.' + repo.toLowerCase() + '.memory';
  const api = repo === 'Core' ? 'MemoryAccount' : repo === 'GGClient' ? 'ClientMemoryMonitor' : repo + 'Memory';
  return [id, { repo, api, folder: 'unity_project/Packages/' + id }];
}));

export const memoryManifest = 'Memory~/package.json';

export function embeddedRelease(id, entry, revision, manifest, owner) {
  const spec = memoryPackages.get(id);
  assert.ok(spec && owner?.repo === spec.repo && owner.id === id, 'Unknown embedded owner: ' + id);
  assert.equal(entry.source, 'embedded', id);
  assert.equal(entry.depth, 0, id);
  assert.equal(entry.version, 'file:' + id, 'Invalid embedded path: ' + id);
  assert.equal(manifest.name, id);
  assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/);
  assert.equal(manifest.version, owner.version, 'Embedded version differs from owner: ' + id);
  assert.deepEqual(manifest.dependencies, entry.dependencies, 'Embedded lock dependencies: ' + id);
  assert.deepEqual(manifest.dependencies, owner.dependencies, 'Embedded owner dependencies: ' + id);
  const base = 'https://github.com/gonglei007/GGFramework-Demo';
  return {
    revision, packageVersion: manifest.version, embedded: true, ownerRevision: owner.revision,
    commitUrl: base + '/commit/' + revision,
    manifestUrl: base + '/blob/' + revision + '/' + spec.folder + '/package.json',
  };
}
