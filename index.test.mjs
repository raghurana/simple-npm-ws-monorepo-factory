import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const cli = join(import.meta.dirname, 'index.mjs');

test('scaffolds into cwd, named after it, without touching existing files', (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'mono-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const cwd = join(temp, 'My App');
  mkdirSync(join(cwd, '.docs'), { recursive: true });
  writeFileSync(join(cwd, '.docs/notes.md'), 'mine');
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  const read = (file) => JSON.parse(readFileSync(join(cwd, file), 'utf8'));

  assert.match(run('unknown').stderr, /Usage:/);

  for (const file of ['libs', 'package.json']) writeFileSync(join(cwd, file), 'mine');
  const conflict = run();
  assert.equal(conflict.status, 1);
  assert.match(conflict.stderr, /already exist:\nlibs\npackage\.json\n$/);
  assert.ok(!existsSync(join(cwd, 'tools')));
  for (const file of ['libs', 'package.json']) {
    assert.equal(readFileSync(join(cwd, file), 'utf8'), 'mine');
    rmSync(join(cwd, file));
  }

  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(read('package.json').name, 'my-app');
  assert.equal(read('package-lock.json').name, 'my-app');
  assert.equal(read('package-lock.json').packages[''].name, 'my-app');
  for (const path of ['.git', 'apps', 'libs', 'node_modules']) assert.ok(existsSync(join(cwd, path)), path);
  assert.equal(readFileSync(join(cwd, '.docs/notes.md'), 'utf8'), 'mine');
});
