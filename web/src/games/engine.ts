// The game template. A game is plain data. This file plays any game; it knows nothing about crypto.
export interface Round {
  prompt: string;      // the question, in plain words
  sample?: string;     // optional thing to judge, like a message or a pop-up (made up, never a real link)
  options: string[];   // 2 to 4 choices
  answer: number;      // index of the right option
  why: string;         // shown after every answer, right or wrong
}
export interface Game { id: string; title: string; blurb: string; minutes: number; rounds: Round[] }

export interface Run {
  game: Game;
  queue: number[];          // round indexes still to ask, in order
  at: number;               // position in queue
  retrying: boolean;        // true while re-asking missed rounds
  picked: number | null;
  score: number;            // first tries only
  streak: number;
  bestStreak: number;
  missed: number[];
  phase: 'asking' | 'feedback' | 'summary';
}

export const start = (game: Game): Run => ({
  game, queue: game.rounds.map((_, i) => i), at: 0, retrying: false, picked: null,
  score: 0, streak: 0, bestStreak: 0, missed: [], phase: 'asking',
});

export const current = (r: Run) => r.game.rounds[r.queue[r.at]];

export function pick(r: Run, choice: number): Run {
  if (r.phase !== 'asking') return r;
  const right = choice === current(r).answer;
  // Second tries are practice: they never move the streak.
  const streak = r.retrying ? r.streak : right ? r.streak + 1 : 0;
  return {
    ...r, picked: choice, phase: 'feedback', streak, bestStreak: Math.max(r.bestStreak, streak),
    score: r.score + (right && !r.retrying ? 1 : 0),
    missed: right || r.retrying ? r.missed : [...r.missed, r.queue[r.at]],
  };
}

export function next(r: Run): Run {
  if (r.phase !== 'feedback') return r;
  if (r.at + 1 < r.queue.length) return { ...r, at: r.at + 1, picked: null, phase: 'asking' };
  if (!r.retrying && r.missed.length) return { ...r, queue: r.missed, at: 0, retrying: true, picked: null, phase: 'asking' };
  return { ...r, phase: 'summary' };
}

export function summary(r: Run) {
  const total = r.game.rounds.length;
  const accuracy = Math.round((r.score / total) * 100);
  return { score: r.score, total, accuracy, bestStreak: r.bestStreak, stars: accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1 };
}
