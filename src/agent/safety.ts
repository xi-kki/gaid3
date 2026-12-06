export interface SafetyCheckResult {
  riskScore: number; // 0 (completely safe) to 100 (critical danger)
  isIrreversible: boolean;
  warnings: string[];
  recommendations: string[];
  safeNextStep: string;
}

// Same rules as api/safety.ts (that file is deployed on its own, so the helper is repeated here).
const PROSE_WORDS = new Set((
  'the and are was were you your how what why please explain while between using with that this have has not but from when ' +
  'where who which would could should will they them their there these those into then than been being does did its'
).split(' '));

function looksLikeRecoveryPhrase(text: string): boolean {
  let run = 0;
  for (const word of text.split(/[\s,;]+/)) {
    run = /^[a-z]{3,8}$/.test(word) && !PROSE_WORDS.has(word) ? run + 1 : 0;
    if (run >= 12) return true;
  }
  return false;
}

const SHARING_SECRET = /\b(?:my|our)\s+(?:seed phrase|secret recovery phrase|private key|mnemonic(?: phrase)?|recovery (?:phrase|words))\s*(?:is|are|:)|\bhere\s+(?:is|are)\s+my\s+(?:seed|secret|private|mnemonic|recovery)|\b(?:paste|pasted|pasting|sending|sent)\s+my\s+(?:seed|secret|private|mnemonic|recovery)/;

export class SafetyGuardian {
  /**
   * Scans text or transaction input for dangerous patterns
   */
  static evaluateAction(actionDescription: string): SafetyCheckResult {
    const text = actionDescription.toLowerCase();
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let riskScore = 10;
    let isIrreversible = false;

    // 1. Leak detection looks at what was pasted, not at what the question is about.
    const seedWords = looksLikeRecoveryPhrase(text);
    const privateKeyPattern = /\b0x[a-f0-9]{64}\b|[1-9A-HJ-NP-Za-km-z]{44,88}/i;
    if (seedWords || privateKeyPattern.test(actionDescription) || SHARING_SECRET.test(text)) {
      riskScore = 100;
      isIrreversible = true;
      warnings.push('CRITICAL RISK: Potential Private Key or Seed Phrase detected.');
      recommendations.push('NEVER share your 12/24-word seed phrase or private key with anyone or any AI agent.');
      recommendations.push('Legitimate dApps and support staff will NEVER ask for your secret phrase.');
      return {
        riskScore,
        isIrreversible,
        warnings,
        recommendations,
        safeNextStep: 'Immediately stop and keep your secret phrase stored securely offline on physical paper.'
      };
    }

    // 2. Unlimited Token Approvals
    if (text.includes('approve') || text.includes('unlimited') || text.includes('infinite') || text.includes('setapprovalforall')) {
      riskScore = Math.max(riskScore, 75);
      warnings.push('High Approval Warning: Unlimited token approvals allow smart contracts to spend all of your tokens.');
      recommendations.push('Only approve the exact amount needed for this single transaction.');
      recommendations.push('Regularly revoke old contract allowances on tools like Revoke.cash or Sui explorer.');
    }

    // 3. Phishing / Unverified links
    if (text.includes('http://') || (text.includes('.xyz') && !text.includes('walrus.xyz')) || text.includes('claim-airdrop') || text.includes('free-mint')) {
      riskScore = Math.max(riskScore, 80);
      warnings.push('Suspicious URL Pattern: Many phishing dApps use fake look-alike URLs to drain wallets.');
      recommendations.push('Double check the exact spelling of the domain and use official bookmarked links.');
    }

    // 4. Cross-chain Bridging & Sending Funds
    if (text.includes('bridge') || text.includes('transfer') || text.includes('send')) {
      isIrreversible = true;
      riskScore = Math.max(riskScore, 50);
      warnings.push('Irreversible Action: Blockchain transactions cannot be reversed or refunded once confirmed.');
      recommendations.push('Verify the destination network (e.g. Sui vs Ethereum) and send a tiny test transaction first.');
    }

    // 5. Gas / SUI fees
    if (text.includes('all-in') || text.includes('send max') || text.includes('swap all')) {
      riskScore = Math.max(riskScore, 40);
      warnings.push('Gas Reserve Warning: Leaving 0 native token (SUI/ETH) will trap your wallet without gas for future transactions.');
      recommendations.push('Always leave at least 0.5 to 1 SUI (or $5-10 worth of gas) in your wallet.');
    }

    const safeNextStep =
      riskScore > 60
        ? 'Pause here. Verify contract addresses and confirm you are on the verified official website before approving.'
        : 'Review the details on your wallet screen carefully, check the gas fee, and proceed when comfortable.';

    return {
      riskScore,
      isIrreversible,
      warnings,
      recommendations,
      safeNextStep
    };
  }
}
