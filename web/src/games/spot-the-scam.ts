import type { Game } from './engine';

const SAFE = 'Looks safe';
const RISKY = 'Looks risky';

// All messages and sites below are made up for practice.
export const spotTheScam: Game = {
  id: 'spot-the-scam',
  title: 'Spot the scam',
  blurb: 'Read each message. Is it safe, or a trap? Scammers use the same few tricks.',
  minutes: 3,
  rounds: [
    { prompt: 'A stranger messages you:', sample: 'Hi, I am from wallet support. Your account has a problem. Send me your 12 recovery words so I can fix it.',
      options: [SAFE, RISKY], answer: 1,
      why: 'Real support never asks for your recovery words. Anyone who asks is trying to empty your wallet.' },
    { prompt: 'You get this email:', sample: 'A new version of your wallet app is out. Open the app yourself and check Settings, then Updates.',
      options: [SAFE, RISKY], answer: 0,
      why: 'It gives no link and asks for nothing. It tells you to go to the app yourself, which is the safe way to check.' },
    { prompt: 'You see this post:', sample: 'FREE 500 coins for the first 100 people. Connect your wallet in the next 10 minutes at coin-claim-now.example',
      options: [SAFE, RISKY], answer: 1,
      why: 'Free money, a rush and a strange website are the three classic tricks. Real giveaways never need you to hurry.' },
    { prompt: 'A website pop-up says:', sample: 'This app wants permission to spend an unlimited amount of your coins, forever.',
      options: [SAFE, RISKY], answer: 1,
      why: 'You should only allow the exact amount for what you are doing. Unlimited permission lets the app take everything later.' },
    { prompt: 'A friend writes in chat:', sample: 'I am stuck abroad and my card is blocked. Please send 50 dollars now, I will pay you back tomorrow.',
      options: [SAFE, RISKY], answer: 1,
      why: 'Friends get hacked too. Call them or ask something only they would know before you send anything.' },
    { prompt: 'You typed the official swap site yourself. Your wallet shows:', sample: 'Swap 10 coins for 9.8 dollars. Fee: tiny. Same numbers you entered.',
      options: [SAFE, RISKY], answer: 0,
      why: 'You started it, the site is the one you typed, and the numbers match what you entered. That is what a normal request looks like.' },
    { prompt: 'An ad says:', sample: 'Guaranteed 20 percent profit every week. Just deposit and invite your friends to earn more.',
      options: [SAFE, RISKY], answer: 1,
      why: 'Nobody can guarantee profit. Paying you for inviting friends is how pyramid schemes work.' },
    { prompt: 'You open the support page by typing the official address yourself. It says:', sample: 'We will never ask for your recovery words or your password.',
      options: [SAFE, RISKY], answer: 0,
      why: 'You chose where to go, and the page tells you the rule that keeps you safe. That is a good sign.' },
  ],
};
