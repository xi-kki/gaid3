import test from 'node:test';
import assert from 'node:assert/strict';
import { answerBasics, BASICS } from '../lib/basics.ts';

test('common beginner questions get a real answer', () => {
  for (const [q, word] of [
    ['What is gas?', /fee/i],
    ['how do i get a wallet', /wallet/i],
    ['what is sui', /Sui/],
    ['Is it a scam if someone DMs me about an airdrop?', /scam|never/i],
    ['what is a stablecoin', /dollar/i],
    ['what is walrus', /storage|store/i],
    ['whats a seed phrase', /never share/i],
  ] as const) {
    const a = answerBasics(q);
    assert.ok(a, q);
    assert.match(a!, word, q);
  }
});

test('unknown questions return null so the caller can be honest', () => {
  assert.equal(answerBasics('what is the capital of France'), null);
  assert.equal(answerBasics(''), null);
});

test('answers use plain words: no dashes, no jargon the user never asked about', () => {
  for (const b of BASICS) {
    assert.ok(!/[—–]/.test(b.answer), b.id);
    assert.ok(!/ - /.test(b.answer), b.id);
    assert.ok(!/zklogin|testnet|blob|decentralized/i.test(b.answer), b.id);
    assert.ok(b.answer.length < 520, b.id);
  }
});
