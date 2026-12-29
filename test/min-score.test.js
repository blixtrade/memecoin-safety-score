import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseMinScore } from '../index.js';

const cli = fileURLToPath(new URL('../cli.js', import.meta.url));
const env = { ...process.env };
delete env.MEMECOINAPI_KEY;
// The bundled demo fixture scores 77.
const demo = (...extra) => spawnSync(process.execPath, [cli, '--demo', ...extra], { encoding: 'utf8', env });

test('parseMinScore accepts 0..99 and rejects out-of-range or non-numeric values', () => {
  assert.equal(parseMinScore(undefined), undefined);
  assert.equal(parseMinScore('0'), 0);
  assert.equal(parseMinScore('99'), 99);
  for (const bad of ['120', '-1', 'abc', '', true]) assert.throws(() => parseMinScore(bad), /--min-score/);
});

test('--min-score above the demo score exits 2 but still prints the result', () => {
  const r = demo('--min-score', '80');
  assert.equal(r.status, 2, r.stderr);
  assert.match(r.stdout, /Score:/);
});

test('--min-score at or below the demo score exits 0', () => {
  for (const n of ['70', '77']) assert.equal(demo('--min-score', n).status, 0);
});

test('--min-score 120 errors with exit 1 before printing a result', () => {
  const r = demo('--min-score', '120');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--min-score must be a number between 0 and 99/);
  assert.doesNotMatch(r.stdout, /Score:/);
});
