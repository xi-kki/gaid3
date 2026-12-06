import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDispatcher } from '../lib/dispatch.ts';

const res = () => ({ code: 200, body: undefined as unknown, status(c: number) { this.code = c; return this; }, json(b: unknown) { this.body = b; return this; } });

test('routes to the handler named by the type query', async () => {
  const calls: string[] = [];
  const d = makeDispatcher({ flashcards: async () => { calls.push('f'); }, mindmap: async () => { calls.push('m'); } });
  await d({ query: { type: 'mindmap' } } as any, res() as any);
  assert.deepEqual(calls, ['m']);
});

test('unknown or missing type is a 404, not a crash', async () => {
  const d = makeDispatcher({ flashcards: async () => {} });
  for (const type of ['nope', undefined, '__proto__', 'constructor']) {
    const r = res();
    await d({ query: { type } } as any, r as any);
    assert.equal(r.code, 404, String(type));
  }
});

test('a handler that throws becomes a 500, not an unhandled error', async () => {
  const d = makeDispatcher({ boom: async () => { throw new Error('x'); } });
  const r = res();
  await d({ query: { type: 'boom' } } as any, r as any);
  assert.equal(r.code, 500);
});
