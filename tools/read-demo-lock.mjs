import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const lock = 'unity_project/Packages/packages-lock.json';

// Resolve history and bytes against the same branch snapshot. No REST quota,
// no working tree, no hooks or scripts from the Demo repository.
export function readDemoLock(url = 'https://github.com/gonglei007/GGFramework-Demo.git') {
  const tmp = mkdtempSync(join(tmpdir(), 'demo-lock-'));
  const git = (...args) => execFileSync('git', args, {
    cwd: tmp, stdio: 'pipe', encoding: 'utf8', timeout: 90000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  try {
    git('clone', '--quiet', '--bare', '--single-branch', '--branch', 'main',
      '--filter=blob:none', '--no-tags', '--', url, '.');
    const revision = git('log', '-1', '--format=%H', 'HEAD', '--', lock, 'unity_project/Packages/Previews/*.tgz').trim();
    if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error('Missing Demo lock history');
    const blob = git('rev-parse', 'HEAD:' + lock).trim();
    if (blob !== git('rev-parse', revision + ':' + lock).trim())
      throw new Error('Inconsistent Demo lock revision');
    return { revision, text: git('show', revision + ':' + lock) };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
