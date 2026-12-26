#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, lstatSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import templates from './templates.json' with { type: 'json' };

const usage = `Usage: newmono <project-name> [template] [--skip-install]
Templates: ${Object.keys(templates).join(', ')} (default: basic)`;

function run(cwd, command, ...args) {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

function exportTemplate({ repository, revision }, destination) {
  const source = mkdtempSync(join(tmpdir(), 'newmono-'));
  try {
    run(source, 'git', 'init', '-q');
    run(source, 'git', 'fetch', '-q', '--depth=1', repository, revision);
    run(source, 'git', 'read-tree', 'FETCH_HEAD');
    mkdirSync(destination);
    run(source, 'git', 'checkout-index', '--all', `--prefix=${destination}/`);
  } finally {
    rmSync(source, { recursive: true, force: true });
  }
}

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      'skip-install': { type: 'boolean' },
    },
  });
  if (values.help) return console.log(usage);
  const [name, template = 'basic'] = positionals;
  if (!name || positionals.length > 2) throw new Error(usage);
  if (!/^[a-z0-9][a-z0-9._-]{0,213}$/.test(name) || ['node_modules', 'favicon.ico'].includes(name)) {
    throw new Error('Use a lowercase npm project name, e.g. loans-review.');
  }
  if (!Object.hasOwn(templates, template)) throw new Error(`Unknown template: ${template}\n${usage}`);
  const destination = resolve(name);
  if (lstatSync(destination, { throwIfNoEntry: false })) {
    throw new Error(`${destination} already exists.`);
  }

  console.log(`Creating ${name} from ${template}...`);
  exportTemplate(templates[template], destination);
  mkdirSync(join(destination, 'apps'), { recursive: true });
  for (const file of ['package.json', 'package-lock.json']) {
    const path = join(destination, file);
    const manifest = JSON.parse(readFileSync(path, 'utf8'));
    manifest.name = name;
    if (file === 'package-lock.json') manifest.packages[''].name = name;
    writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n');
  }
  run(destination, 'git', 'init', '-q');
  if (!values['skip-install']) {
    try {
      run(destination, 'npm', 'ci');
    } catch {
      throw new Error(`Installation failed. Retry with: cd ${name} && npm ci`);
    }
  }
  console.log(`Next: cd ${name}${values['skip-install'] ? ' && npm ci' : ''}`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
