// Rewards that bring people back without rewarding clicking: levels come from stars (which need accuracy),
// and the day streak forgives one missed day a week.
export const LEVELS = [
  { at: 0, name: 'Just starting', note: 'Play your first game.' },
  { at: 2, name: 'Careful beginner', note: 'You know the basic traps.' },
  { at: 4, name: 'Scam spotter', note: 'You catch most tricks.' },
  { at: 7, name: 'Safe sender', note: 'You move money with care.' },
  { at: 9, name: 'Wallet guardian', note: 'Every game at three stars.' },
] as const;

export function levelFor(totalStars: number) {
  let i = 0;
  for (let k = 0; k < LEVELS.length; k++) if (totalStars >= LEVELS[k].at) i = k;
  const next = LEVELS[i + 1];
  const base = LEVELS[i].at;
  return {
    index: i, name: LEVELS[i].name, note: LEVELS[i].note, stars: totalStars,
    toNext: next ? next.at - totalStars : 0,
    nextName: next?.name ?? null,
    pct: next ? Math.round(((totalStars - base) / (next.at - base)) * 100) : 100,
  };
}

export interface Streak { count: number; last: string | null; graceAt: string | null }

const dayNumber = (d: string) => Math.floor(Date.parse(d + 'T00:00:00Z') / 86400000);
export const diffDays = (a: string, b: string) => dayNumber(b) - dayNumber(a);

export function updateStreak(s: Streak, today: string): Streak {
  if (!s.last) return { count: 1, last: today, graceAt: s.graceAt };
  const gap = diffDays(s.last, today);
  if (gap <= 0) return s;
  if (gap === 1) return { count: s.count + 1, last: today, graceAt: s.graceAt };
  const graceReady = !s.graceAt || diffDays(s.graceAt, today) >= 7;
  if (gap === 2 && graceReady) return { count: s.count + 1, last: today, graceAt: today };
  return { count: 1, last: today, graceAt: s.graceAt };
}

export function shareText(title: string, s: { score: number; total: number; stars: number; bestStreak: number; accuracy: number }) {
  const stars = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);
  return `I got ${s.score} of ${s.total} right on "${title}" in Gaid3 ${stars}. Longest streak: ${s.bestStreak}. Can you beat it?`;
}
