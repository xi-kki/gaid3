import test from 'node:test';
import assert from 'node:assert/strict';
import { scanSecurity } from '../api/safety.ts';

const SEED12 = 'abandon ability able about above absent absorb abstract absurd abuse access accident';
const SEED24 = `${SEED12} account accuse achieve acid acoustic acquire across act action actor actress actual`;

test('questions about seed phrases or private keys are not a leak', () => {
  for (const q of [
    'What is a seed phrase?',
    'Is it safe to share my private key with support?',
    'How do I back up my secret recovery phrase safely?',
    'Why do wallets use 12 words?',
  ]) assert.equal(scanSecurity(q).isCritical, false, q);
});

test('an ordinary long sentence is not mistaken for a recovery phrase', () => {
  const text = 'please explain exactly how wallets keep coins safe while swapping tokens between decentralized exchanges using simple steps';
  assert.equal(scanSecurity(text).isCritical, false);
});

test('a pasted recovery phrase is critical', () => {
  assert.equal(scanSecurity(SEED12).isCritical, true);
  assert.equal(scanSecurity(`my wallet words are ${SEED24}`).isCritical, true);
});

test('a pasted private key is critical', () => {
  assert.equal(scanSecurity(`0x${'ab12'.repeat(16)}`).isCritical, true);
});

test('saying the phrase is being shared is critical', () => {
  assert.equal(scanSecurity('here is my seed phrase, please check it').isCritical, true);
  assert.equal(scanSecurity('my private key is below').isCritical, true);
});
