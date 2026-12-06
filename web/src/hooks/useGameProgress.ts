import { useCallback, useState } from 'react';

export interface GameRecord { stars: number; best: number; plays: number }
const KEY = 'gaid3_games';

function load(): Record<string, GameRecord> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export function useGameProgress() {
  const [progress, setProgress] = useState<Record<string, GameRecord>>(load);
  const record = useCallback((id: string, stars: number, score: number) => {
    setProgress((p) => {
      const old = p[id];
      const next = { ...p, [id]: { stars: Math.max(old?.stars ?? 0, stars), best: Math.max(old?.best ?? 0, score), plays: (old?.plays ?? 0) + 1 } };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: lasts for this tab only */ }
      return next;
    });
  }, []);
  return { progress, record };
}
