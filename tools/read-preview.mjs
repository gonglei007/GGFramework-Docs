import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

export async function previewRelease(id, entry, revision, download) {
  if (!/^com\.gonglei\.ggframework\.[a-z0-9._-]+$/.test(id) ||
      entry.version !== 'file:Previews/' + id + '.tgz' || !/^[a-f0-9]{40}$/.test(revision)) {
    throw new Error('Unexpected preview package path or revision for ' + id);
  }
  const repo = 'gonglei007/GGFramework-Demo';
  const path = 'unity_project/Packages/Previews/' + id + '.tgz';
  const bytes = await download('https://raw.githubusercontent.com/' + repo + '/' + revision + '/' + path);
  // Read only this member into memory. Never unpack the archive to disk or run package code.
  const text = execFileSync('tar', ['-xzOf', '-', 'package/package.json'], {
    input: bytes, encoding: 'utf8', timeout: 15000, maxBuffer: 128 * 1024, stdio: 'pipe',
  });
  const manifest = JSON.parse(text.replace(/^\uFEFF/, ''));
  if (manifest.name !== id || typeof manifest.version !== 'string' ||
      !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(manifest.version) ||
      !isDeepStrictEqual(manifest.dependencies ?? {}, entry.dependencies)) {
    throw new Error('Preview package manifest differs from the lock for ' + id);
  }
  return {
    packageVersion: manifest.version, revision,
    commitUrl: 'https://github.com/' + repo + '/commit/' + revision,
    manifestUrl: 'https://github.com/' + repo + '/blob/' + revision + '/' + path,
    archiveSha256: createHash('sha256').update(bytes).digest('hex'),
  };
}
