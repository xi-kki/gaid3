import test from 'node:test';
import assert from 'node:assert/strict';
import { levelFor, updateStreak, shareText, LEVELS } from '../web/src/games/progress.ts';

test('level rises with total stars and reports the next goal', () => {
  assert.equal(levelFor(0).name, LEVELS[0].name);
  assert.equal(levelFor(0).toNext, LEVELS[1].at);
  assert.equal(levelFor(4).name, LEVELS[2].name);
  const top = levelFor(99);
  assert.equal(top.name, LEVELS[LEVELS.length - 1].name);
  assert.equal(top.toNext, 0);
  assert.equal(top.pct, 100);
});

test('level names are plain words with no dashes', () => {
  for (const l of LEVELS) assert.ok(!/[—–]|\s-\s/.test(l.name + l.note), l.name);
});

test('first play starts a streak of 1', () => {
  assert.deepEqual(updateStreak({ count: 0, last: null, graceAt: null }, '2026-12-06'), { count: 1, last: '2026-12-06', graceAt: null });
});

test('playing twice in a day changes nothing', () => {
  const s = { count: 3, last: '2026-12-06', graceAt: null };
  assert.deepEqual(updateStreak(s, '2026-12-06'), s);
});

test('playing the next day extends the streak', () => {
  assert.equal(updateStreak({ count: 3, last: '2026-12-05', graceAt: null }, '2026-12-06').count, 4);
});

test('one missed day is forgiven once, then the grace is used up', () => {
  const a = updateStreak({ count: 5, last: '2026-12-04', graceAt: null }, '2026-12-06');
  assert.equal(a.count, 6);
  assert.equal(a.graceAt, '2026-12-06');
  const b = updateStreak({ count: 6, last: '2026-12-08', graceAt: '2026-12-06' }, '2026-12-10');
  assert.equal(b.count, 1);
});

test('grace comes back after a week', () => {
  const s = updateStreak({ count: 9, last: '2026-12-14', graceAt: '2026-12-06' }, '2026-12-16');
  assert.equal(s.count, 10);
});

test('two or more missed days reset the streak', () => {
  assert.equal(updateStreak({ count: 9, last: '2026-12-01', graceAt: null }, '2026-12-06').count, 1);
});

test('share text is short, plain and has no real links', () => {
  const t = shareText('Spot the scam', { score: 7, total: 8, stars: 2, bestStreak: 6, accuracy: 88 });
  assert.match(t, /7 of 8/);
  assert.ok(t.length < 200);
  assert.ok(!/[—–]/.test(t));
});
