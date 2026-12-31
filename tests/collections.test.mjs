// No installs needed: node --test tests/collections.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
const quoted = s => [...s.matchAll(/'([A-Za-z_]+)'/g)].map(m => m[1]);
const tsList = name => quoted(read('src/data/collections.ts').match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\] as const`))[1]);
const ruleList = name => quoted(read('firestore.rules').match(new RegExp(`function ${name}\\(\\) \\{\\s*return \\[([\\s\\S]*?)\\];`))[1]);
const files = dir => readdirSync(dir).flatMap(f => statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]);

test('rules and collections.ts list the same names', () => {
  assert.deepEqual(ruleList('appCollections'), tsList('APP'));
  assert.deepEqual(ruleList('legacyCollections'), tsList('LEGACY'));
  for (const name of tsList('WEARABLE')) assert.match(read('firestore.rules'), new RegExp(`match /users/\\{uid\\}/${name}/\\{id\\}`));
});

test('every collection the app touches is registered (so it is allowed, exported and deleted)', () => {
  const known = new Set([...tsList('WEARABLE'), ...tsList('APP'), ...tsList('LEGACY'), 'consents']);
  const patterns = [
    /useRecords(?:<[^()]*>)?\(\s*['"]([\w-]+)['"]/g,
    /(?:collection|doc)\(\s*db\s*,\s*['"]users['"]\s*,\s*[\w.?!]+\s*,\s*['"]([\w-]+)['"]/g,
    /userCol\(\s*['"]([\w-]+)['"]/g,
  ];
  const unknown = [];
  for (const file of files(join(root, 'src')).filter(f => /\.tsx?$/.test(f))) {
    const source = readFileSync(file, 'utf8');
    for (const p of patterns) for (const m of source.matchAll(p)) if (!known.has(m[1])) unknown.push(`${m[1]} in ${file.slice(root.length + 1)}`);
    for (const m of source.matchAll(/(?:collection|doc)\(\s*db\s*,\s*['"]([\w-]+)['"]/g)) if (m[1] !== 'users') unknown.push(`top-level ${m[1]} in ${file.slice(root.length + 1)}`);
  }
  assert.deepEqual(unknown, [], 'Add these to src/data/collections.ts and firestore.rules');
});
