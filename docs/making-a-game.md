# Making a game

A game in Gaid3 is a plain data file. The player screen, scoring, streaks, stars and "missed ones come back" all come from the template, so you only write questions.

## Add a game in 3 steps

1. Copy `web/src/games/spot-the-scam.ts` to a new file, for example `web/src/games/my-game.ts`.
2. Change the id, title, blurb and rounds.
3. Add it to the list in `web/src/games/index.ts`:

```ts
import { myGame } from './my-game.ts';
export const GAMES: Game[] = [spotTheScam, keepYourWordsSafe, feesAndFirstSend, myGame];
```

It now shows up in the Play tab. No other change is needed.

## A round

```ts
{
  prompt: 'You get this email:',            // the question
  sample: 'Open the app yourself...',      // optional: the thing to judge (made up, never a real link)
  options: ['Looks safe', 'Looks risky'],   // 2 to 4 choices
  answer: 0,                                // index of the right option
  why: 'It gives no link and asks for nothing.', // shown after every answer
}
```

## Rules the tests enforce (`npm test`)

- 5 or more rounds, 2 to 4 options each, a valid `answer`, a real `why`.
- Plain words. No dashes, no jargon like zkLogin or testnet.
- Unique game ids.

## How scoring works

- Score counts first tries only.
- Wrong answers come back once at the end. They do not change score or streak.
- Stars: 3 for 90 percent or more, 2 for 70 percent, 1 for finishing.
- Best stars and score are saved in the browser.

## Writing good questions

- One idea per round. Make the wrong options things real people believe.
- Explain why in one or two short sentences a 14 year old would follow.
- Never use a real website, wallet address or person in a sample.
