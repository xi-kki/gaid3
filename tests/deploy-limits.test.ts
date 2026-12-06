import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

// Vercel's free plan allows 12 serverless functions and every file under api/ counts as one.
// Going over makes the deploy fail (it did on 2026-12-06). Put helpers in lib/ instead.
const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

test('api/ stays within the Vercel free plan limit of 12 functions', () => {
  const files = walk('api').filter((f) => /\.(ts|js|mjs|cjs)$/.test(f));
  assert.ok(files.length <= 12, `${files.length} files under api/: ${files.join(', ')}`);
});
