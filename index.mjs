#!/usr/bin/env node
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import templates from './templates.json' with { type: 'json' };

const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const run = (command, input) => execSync(command, { input, stdio: [input ? 'pipe' : 'inherit', 'inherit', 'inherit'] });

const template = templates[process.argv[2] ?? 'basic'];
if (!template) fail(`Usage: npx new-npm-mono-rr [${Object.keys(templates).join(' | ')}]`);

// npm names must be lowercase, URL-safe and not start with a dot or underscore.
const name = basename(process.cwd()).toLowerCase().replace(/^[._]+|[^a-z0-9._-]+/g, '-');
console.log(`Creating ${name}...`);

const response = await fetch(`${template.repository.replace(/\.git$/, '')}/archive/${template.revision}.tar.gz`);
if (!response.ok) fail(`Template download failed: HTTP ${response.status}`);
const archive = Buffer.from(await response.arrayBuffer());

// Only folders may already exist; tar would overwrite anything else.
const conflicts = execSync('tar -tzf -', { input: archive, encoding: 'utf8' })
  .split(/\r?\n/)
  .map((entry) => ({ path: entry.split('/').slice(1).join('/').replace(/\/$/, ''), isFolder: entry.endsWith('/') }))
  .filter(({ path, isFolder }) => existsSync(path) && !(isFolder && statSync(path).isDirectory()))
  .map(({ path }) => path);
if (conflicts.length) fail(`Nothing written; these files already exist:\n${conflicts.join('\n')}`);

run('tar -xzf - --strip-components=1', archive);
mkdirSync('apps', { recursive: true });

for (const file of ['package.json', 'package-lock.json']) {
  const json = JSON.parse(readFileSync(file, 'utf8'));
  json.name = name;
  if (json.packages) json.packages[''].name = name;
  writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}

run('git init -q');
run('npm ci');
console.log('Done. Add an app with: npm run new:cli');
