import test from 'node:test';
import assert from 'node:assert/strict';
import { askGroq } from '../api/llm.ts';

const ok = (content: string) => new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
const status = (n: number) => new Response('{}', { status: n });

test('uses the first model when it answers', async () => {
  const seen: string[] = [];
  const r = await askGroq({ key: 'k', system: 's', message: 'hi', fetchImpl: async (_u, init) => { seen.push(JSON.parse(String(init?.body)).model); return ok('Hello'); } });
  assert.equal(r.reply, 'Hello');
  assert.equal(seen.length, 1);
});

test('moves to the next model after a 429 and records why', async () => {
  let n = 0;
  const r = await askGroq({ key: 'k', system: 's', message: 'hi', fetchImpl: async () => (++n === 1 ? status(429) : ok('Second model')) });
  assert.equal(r.reply, 'Second model');
  assert.match(r.attempts[0], /429/);
});

test('treats an empty answer as a failure and tries again', async () => {
  let n = 0;
  const r = await askGroq({ key: 'k', system: 's', message: 'hi', fetchImpl: async () => (++n === 1 ? ok('') : ok('Third time')) });
  assert.equal(r.reply, 'Third time');
  assert.match(r.attempts[0], /empty/);
});

test('survives network errors and gives up after every model fails', async () => {
  const r = await askGroq({ key: 'k', system: 's', message: 'hi', fetchImpl: async () => { throw new Error('down'); } });
  assert.equal(r.reply, null);
  assert.equal(r.attempts.length, 3);
});

test('never puts the key in the attempt log', async () => {
  const r = await askGroq({ key: 'SECRETKEY', system: 's', message: 'hi', fetchImpl: async () => status(500) });
  assert.ok(!JSON.stringify(r).includes('SECRETKEY'));
});
