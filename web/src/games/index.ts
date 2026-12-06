import type { Game } from './engine.ts';
import { spotTheScam } from './spot-the-scam.ts';
import { keepYourWordsSafe } from './keep-your-words-safe.ts';
import { feesAndFirstSend } from './fees-and-first-send.ts';

// To add a game: make a file like spot-the-scam.ts and list it here. See docs/making-a-game.md.
export const GAMES: Game[] = [spotTheScam, keepYourWordsSafe, feesAndFirstSend];
