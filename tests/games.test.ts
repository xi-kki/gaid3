import test from 'node:test';
import assert from 'node:assert/strict';
import { start, pick, next, summary, type Game } from '../web/src/games/engine.ts';
import { GAMES } from '../web/src/games/index.ts';

const g: Game = {
  id: 't', title: 'T', blurb: 'b', minutes: 1,
  rounds: [
    { prompt: 'one', options: ['a', 'b'], answer: 0, why: 'because a' },
    { prompt: 'two', options: ['a', 'b'], answer: 1, why: 'because b' },
    { prompt: 'three', options: ['a', 'b', 'c'], answer: 2, why: 'because c' },
  ],
};

test('a correct pick scores and builds a streak', () => {
  let r = pick(start(g), 0);
  assert.equal(r.score, 1);
  assert.equal(r.streak, 1);
  assert.equal(r.phase, 'feedback');
});

test('a wrong pick resets the streak and records the miss', () => {
  let r = pick(next(pick(start(g), 0)), 0);
  assert.equal(r.score, 1);
  assert.equal(r.streak, 0);
  assert.deepEqual(r.missed, [1]);
});

test('you cannot pick twice in one round', () => {
  const r = pick(start(g), 0);
  assert.equal(pick(r, 1), r);
});

test('missed rounds come back once for another try, and only first tries score', () => {
  let r = start(g);
  r = next(pick(r, 0));          // right
  r = next(pick(r, 0));          // wrong
  r = next(pick(r, 2));          // right
  assert.equal(r.phase, 'asking');
  assert.equal(r.retrying, true);
  r = pick(r, 1);                // fixed on retry
  assert.equal(r.score, 2);
  r = next(r);
  assert.equal(r.phase, 'summary');
  assert.equal(summary(r).score, 2);
  assert.equal(summary(r).total, 3);
});

test('a perfect run finishes with no retry and 3 stars', () => {
  let r = start(g);
  for (const a of [0, 1, 2]) r = next(pick(r, a));
  assert.equal(r.phase, 'summary');
  assert.equal(summary(r).stars, 3);
});

test('stars: 1 for finishing, 2 for 70 percent, 3 for 90 percent', () => {
  let r = start(g);
  for (const a of [1, 0, 0]) r = next(pick(r, a));  // all wrong first try
  for (const a of [0, 1, 2]) r = next(pick(r, a));  // retries
  assert.equal(summary(r).stars, 1);
});

test('every shipped game is well formed and written in plain words', () => {
  assert.ok(GAMES.length >= 3);
  const ids = new Set<string>();
  for (const game of GAMES) {
    assert.ok(!ids.has(game.id), game.id); ids.add(game.id);
    assert.ok(game.rounds.length >= 5, game.id);
    for (const [i, rd] of game.rounds.entries()) {
      const where = `${game.id}#${i}`;
      assert.ok(rd.options.length >= 2 && rd.options.length <= 4, where);
      assert.ok(Number.isInteger(rd.answer) && rd.answer >= 0 && rd.answer < rd.options.length, where);
      assert.ok(rd.why.length > 20, where);
      const text = [rd.prompt, rd.sample ?? '', rd.why, ...rd.options].join(' ');
      assert.ok(!/[—–]/.test(text), `${where} has a dash`);
      assert.ok(!/ - /.test(text), `${where} has a spaced hyphen`);
      assert.ok(!/zklogin|testnet|blob|decentralized|sovereign/i.test(text), `${where} jargon`);
    }
  }
});

test('a retry never changes the streak or the best streak', () => {
  let r = start(g);
  r = next(pick(r, 0));   // right, streak 1
  r = next(pick(r, 0));   // wrong, streak 0
  r = next(pick(r, 2));   // right, streak 1
  const before = { streak: r.streak, best: r.bestStreak };
  r = pick(r, 1);         // correct retry
  assert.equal(r.streak, before.streak);
  assert.equal(r.bestStreak, before.best);
  assert.equal(summary(next(r)).bestStreak, 1);
});
