import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('../..', import.meta.url).pathname;
const SKIP = new Set(['.git', 'node_modules', '.worktrees', 'docs']);
const MAX_LINES = 200;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [relative(ROOT, path)];
  });
}
const files = walk(ROOT);

test(`no code file is longer than ${MAX_LINES} lines`, () => {
  const long = files
    .filter((f) => /\.(js|css|html)$/.test(f))
    .filter((f) => readFileSync(join(ROOT, f), 'utf8').split('\n').length > MAX_LINES);
  assert.deepEqual(long, []);
});

test('every test lives under tests/', () => {
  assert.deepEqual(files.filter((f) => f.endsWith('.test.js') && !f.startsWith('tests/')), []);
});

test('the offline cache lists every file the site needs', () => {
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  const shell = [...sw.matchAll(/^\s+'([^']+)',$/gm)].map((m) => m[1]);
  const needed = ['index.html', 'manifest.webmanifest', ...files.filter((f) => /^(css|js|icons)\//.test(f))];
  assert.deepEqual(needed.filter((f) => !shell.includes(f)), []);
  assert.deepEqual(shell.filter((f) => f !== './' && !files.includes(f)), []);
});
