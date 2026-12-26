import assert from 'node:assert/strict';
import test from 'node:test';
import { checkMigration, renderNames, updateNames } from './generate-package-names.mjs';

const pkg = { id: 'demo', repo: 'Core', manifest: 'manifest', assemblies: [{ name: 'A', source: 'asmdef' }] };
const row = { id: 'demo', assembly: 'A', file: 'A.txt', namespaces: ['Example', ''], forwardedNamespaces: ['Hosted'] };

test('preserve global declarations and distinguish namespace ownership from forwarding', () => {
  const table = renderNames([pkg], [row]);
  assert.match(table, /GGFramework-Core .*\[.demo.\]\(manifest\).*\[.A.\]\(asmdef\).*全局<br>`Example`<br>类型转发至 `Hosted`/);
  assert.ok(table.includes('[签名](api/A.txt)'));
  const doc = 'notes\n<!-- package-names:start -->\nold\n<!-- package-names:end -->\nend';
  const next = updateNames(doc, table);
  assert.equal(next, doc.replace('old', table));
  assert.equal(updateNames(next, table), next);
  assert.throws(() => updateNames(doc + doc, table), /Expected one/);
});

test('fail on incomplete coverage and ambiguous or orphaned assemblies', () => {
  assert.throws(() => renderNames([pkg], []), /owner mismatch/);
  assert.throws(() => renderNames([pkg], [{ ...row, id: 'wrong' }]), /owner mismatch/);
  assert.throws(() => renderNames([pkg], [row, row]), /Duplicate assembly/);
  assert.throws(() => renderNames([pkg], [{ ...row, file: 'wrong.txt' }]), /Unexpected API path/);
  assert.throws(() => renderNames([], [row]), /Unexpected API assemblies/);
  assert.throws(() => renderNames([{ ...pkg, assemblies: [] }], []), /Missing package assembly/);
});

test('flag a historical Core key that has moved to the wrong repository', () => {
  assert.throws(() => checkMigration([{ id: 'com.gonglei.ggframework.core.audio', repo: 'Core' }], []), /Review migration/);
});
