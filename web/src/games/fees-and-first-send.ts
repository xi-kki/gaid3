import type { Game } from './engine';

export const feesAndFirstSend: Game = {
  id: 'fees-and-first-send',
  title: 'Fees and your first send',
  blurb: 'Sending money costs a small fee and cannot be undone. Practise the habits that keep you out of trouble.',
  minutes: 3,
  rounds: [
    { prompt: 'What is a network fee?', options: ['A small payment each time you do something, like sending money', 'A monthly subscription', 'A tax paid to your wallet company'], answer: 0,
      why: 'Each action is processed by many computers, and the fee pays them for the work. It is usually tiny.' },
    { prompt: 'You hold 5 coins and want to send all 5. What is the problem?', options: ['None, send all 5', 'You need some left over to pay the fee', 'The wallet will refuse every time'], answer: 1,
      why: 'The fee comes out of your balance. Keep a little extra, or you can end up stuck with no way to move anything.' },
    { prompt: 'You are sending money for the first time to a new address. What is the smart move?', options: ['Send everything at once to save the fee', 'Send a very small test amount first', 'Ask the receiver to send you some first'], answer: 1,
      why: 'A small test costs a tiny fee and proves the address works. A mistake with a big amount cannot be fixed.' },
    { prompt: 'You pasted an address. The last four characters look different from the one you were given. What now?', options: ['It is probably fine, send', 'Stop and compare every character before sending', 'Send half to be careful'], answer: 1,
      why: 'Some viruses swap the address you copied. Check the start and the end every time, and slow down.' },
    { prompt: 'You sent money to the wrong address. Can the wallet company reverse it?', options: ['Yes, within 24 hours', 'Yes, if you contact support', 'No, sends cannot be undone'], answer: 2,
      why: 'There is no bank in the middle to cancel it. That is why checking first matters so much.' },
    { prompt: 'The receiver says the money should arrive on a different network from the one you picked. What do you do?', options: ['Send anyway, it will sort itself out', 'Pause and match the network before sending', 'Pick the cheapest network'], answer: 1,
      why: 'Sending on the wrong network can lose the money for good. The sender and receiver must pick the same one.' },
  ],
};
