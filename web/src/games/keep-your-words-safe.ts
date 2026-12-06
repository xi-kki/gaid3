import type { Game } from './engine';

export const keepYourWordsSafe: Game = {
  id: 'keep-your-words-safe',
  title: 'Keep your words safe',
  blurb: 'Your 12 recovery words are the key to everything. Learn where they go and where they never go.',
  minutes: 3,
  rounds: [
    { prompt: 'What are your 12 recovery words?', options: ['A password for one website', 'The master key to your wallet', 'A code that expires in a day'], answer: 1,
      why: 'Anyone with these words can move everything in your wallet from anywhere. That is why you guard them.' },
    { prompt: 'Where is the best place to keep them?', options: ['Written on paper, stored somewhere safe', 'In a screenshot on your phone', 'In an email to yourself'], answer: 0,
      why: 'Paper cannot be hacked. Photos and emails sync to the cloud, where an attacker can find them.' },
    { prompt: 'A website asks you to type your 12 words to "verify" your wallet. What do you do?', options: ['Type them, it looks official', 'Close the page and never type them', 'Type only the first six'], answer: 1,
      why: 'No honest site ever needs your words. Even six of them make it far easier to guess the rest.' },
    { prompt: 'Your cousin says he can help you set up your wallet if you read him the words. What now?', options: ['Read them, he is family', 'Keep them to yourself and let him guide you without seeing them', 'Text them so he can write them down'], answer: 1,
      why: 'Someone can help you without ever seeing your words. If they hold them, they hold your money.' },
    { prompt: 'You lose your phone but you wrote the words on paper. What happens?', options: ['Your money is gone for good', 'You install the wallet on a new phone and enter the words to get it back', 'You must ask support to restore it'], answer: 1,
      why: 'The words are the wallet. With them you can rebuild it anywhere. Support cannot restore it for you.' },
    { prompt: 'You lose the paper and the phone is gone too. What happens?', options: ['Support can reset it', 'Nobody can get it back, not even the company', 'It comes back after 30 days'], answer: 1,
      why: 'No one holds a spare. That is the price of being fully in charge of your own money, so make a second paper copy and store it apart.' },
  ],
};
