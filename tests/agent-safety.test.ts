import test from 'node:test';
import assert from 'node:assert/strict';
import { SafetyGuardian } from '../src/agent/safety.ts';

const SEED12 = 'abandon ability able about above absent absorb abstract absurd abuse access accident';

test('CLI guardian: a question about seed phrases is not critical', () => {
  for (const q of ['What is a seed phrase?', 'Is a private key the same as a password?']) {
    assert.ok(SafetyGuardian.evaluateAction(q).riskScore < 100, q);
  }
});

test('CLI guardian: an ordinary long sentence is not critical', () => {
  const text = 'please explain exactly how wallets keep coins safe while swapping tokens between decentralized exchanges using simple steps';
  assert.ok(SafetyGuardian.evaluateAction(text).riskScore < 100);
});

test('CLI guardian: a pasted phrase or key is critical', () => {
  assert.equal(SafetyGuardian.evaluateAction(SEED12).riskScore, 100);
  assert.equal(SafetyGuardian.evaluateAction(`0x${'cd34'.repeat(16)}`).riskScore, 100);
  assert.equal(SafetyGuardian.evaluateAction('here is my seed phrase').riskScore, 100);
});
