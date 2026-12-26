import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const cli = join(import.meta.dirname, 'index.mjs');

test('creates a fresh workspace and refuses to overwrite it', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'newmono test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const name = 'test-workspace';
  const root = join(cwd, name);
  execFileSync(process.execPath, [cli, name, '--skip-install'], { cwd });
  const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'));
  assert.equal(read('package.json').name, name);
  assert.equal(read('package-lock.json').name, name);
  assert.equal(read('package-lock.json').packages[''].name, name);
  assert.deepEqual(readdirSync(join(root, 'apps')), []);
  assert.equal(read('libs/shared/package.json').name, 'shared');
  assert.equal(execFileSync('git', ['remote'], { cwd: root }).length, 0);
  const retry = spawnSync(process.execPath, [cli, name, 'basic'], { cwd });
  assert.equal(retry.status, 1);
  assert.match(retry.stderr.toString(), /already exists/);
});

test('rejects missing names, paths and unknown templates', () => {
  for (const args of [[], ['../outside'], ['example', 'unknown']]) {
    const result = spawnSync(process.execPath, [cli, ...args]);
    assert.equal(result.status, 1);
    assert.match(result.stderr.toString(), /Usage:|lowercase npm|Unknown template/);
  }
});
