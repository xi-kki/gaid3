import { useCallback, useState } from 'react';
import { levelFor, updateStreak, type Streak } from '../games/progress';

export interface GameRecord { stars: number; best: number; plays: number }
interface Saved { games: Record<string, GameRecord>; streak: Streak }
const KEY = 'gaid3_games';
const EMPTY: Saved = { games: {}, streak: { count: 0, last: null, graceAt: null } };

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    // Older saves were a plain map of games.
    if (raw && typeof raw === 'object' && raw.games) return { games: raw.games, streak: { ...EMPTY.streak, ...raw.streak } };
    if (raw && typeof raw === 'object') return { games: raw, streak: EMPTY.streak };
  } catch { /* fall through */ }
  return EMPTY;
}

export const totalStars = (games: Record<string, GameRecord>) => Object.values(games).reduce((n, g) => n + g.stars, 0);

export function useGameProgress() {
  const [saved, setSaved] = useState<Saved>(load);

  // Returns the level before and after, so the screen can celebrate a level up.
  const record = useCallback((id: string, stars: number, score: number) => {
    const old = saved.games[id];
    const games = { ...saved.games, [id]: { stars: Math.max(old?.stars ?? 0, stars), best: Math.max(old?.best ?? 0, score), plays: (old?.plays ?? 0) + 1 } };
    const next: Saved = { games, streak: updateStreak(saved.streak, today()) };
    setSaved(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: lasts for this tab only */ }
    return { before: levelFor(totalStars(saved.games)), after: levelFor(totalStars(games)) };
  }, [saved]);

  return { progress: saved.games, streak: saved.streak, level: levelFor(totalStars(saved.games)), record };
}
