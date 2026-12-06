import React, { useEffect, useState } from 'react';
import { GAMES } from '../games';
import { Game, Run, current, next, pick, start, summary } from '../games/engine';
import { shareText } from '../games/progress';
import { useGameProgress } from '../hooks/useGameProgress';

type Result = { before: { name: string; index: number }; after: { name: string; index: number } };

const Stars: React.FC<{ n: number }> = ({ n }) => (
  <span aria-label={`${n} of 3 stars`} className="tracking-widest">
    {[1, 2, 3].map((i) => (
      <span key={i} className={i <= n ? 'text-[#EC612C]' : 'text-white/20'}>★</span>
    ))}
  </span>
);

const STREAK_CALLS: Record<number, string> = { 3: '3 in a row', 5: '5 in a row, you are on fire', 7: '7 in a row, nothing gets past you' };

const Player: React.FC<{
  game: Game;
  onExit: () => void;
  onDone: (stars: number, score: number) => Result;
  onPlay: (g: Game) => void;
  suggestion: Game | null;
}> = ({ game, onExit, onDone, onPlay, suggestion }) => {
  const [run, setRun] = useState<Run>(() => start(game));
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const round = run.phase === 'summary' ? null : current(run);
  const s = summary(run);

  useEffect(() => {
    if (run.phase === 'summary') setResult(onDone(s.stars, s.score));
    // report once when the run ends
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run.phase]);

  if (run.phase === 'summary') {
    const leveledUp = result && result.after.index > result.before.index;
    const copy = async () => {
      try { await navigator.clipboard.writeText(shareText(game.title, s)); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked: nothing to do */ }
    };
    return (
      <div className="space-y-5 text-center py-4">
        <div className="gaid-pop text-2xl"><Stars n={s.stars} /></div>
        <h3 className="text-lg font-bold text-white font-poppins">{s.stars === 3 ? 'Sharp eyes!' : s.stars === 2 ? 'Nicely done' : 'You finished it'}</h3>
        <p className="text-white/70 text-sm">{s.score} of {s.total} right on the first try ({s.accuracy}%). Longest streak: {s.bestStreak}.</p>
        {leveledUp && (
          <div role="status" className="gaid-pop mx-auto max-w-xs p-3 rounded-xl border border-[#EC612C] bg-[#EC612C]/10">
            <p className="text-[11px] uppercase tracking-wider text-[#EC612C]">New level</p>
            <p className="text-white font-semibold text-base">{result!.after.name}</p>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2 text-xs">
          <button onClick={() => setRun(start(game))} className="px-4 py-2 rounded-lg bg-[#EC612C] text-black font-semibold cursor-pointer">{s.stars < 3 ? 'Try for more stars' : 'Play again'}</button>
          {suggestion && <button onClick={() => onPlay(suggestion)} className="px-4 py-2 rounded-lg border border-[#EC612C]/60 text-white cursor-pointer">Next: {suggestion.title}</button>}
          <button onClick={copy} className="px-4 py-2 rounded-lg border border-white/15 text-white/80 cursor-pointer">{copied ? 'Copied' : 'Copy my result'}</button>
          <button onClick={onExit} className="px-4 py-2 rounded-lg border border-white/15 text-white/80 cursor-pointer">All games</button>
        </div>
      </div>
    );
  }

  const right = run.picked === round!.answer;
  const call = run.phase === 'feedback' && right && !run.retrying ? STREAK_CALLS[run.streak] : undefined;
  const step = run.retrying ? `Second try ${run.at + 1} of ${run.queue.length}` : `Question ${run.at + 1} of ${run.queue.length}`;

  return (
    <div className="space-y-4 text-xs">
      <div className="flex items-center justify-between text-white/50">
        <button onClick={onExit} className="hover:text-white cursor-pointer">Back</button>
        <span>{step}</span>
        <span>Streak {run.streak}</span>
      </div>
      <div className="h-1 rounded bg-white/10" aria-hidden>
        <div className="h-1 rounded bg-[#EC612C] transition-all" style={{ width: `${(run.at / run.queue.length) * 100}%` }} />
      </div>
      {run.retrying && <p className="text-[#EC612C]">You missed this one earlier. Try again.</p>}
      <p className="text-white text-sm font-medium">{round!.prompt}</p>
      {round!.sample && <blockquote className="p-3 rounded-xl bg-black/40 border border-white/10 text-white/90 text-sm leading-relaxed">{round!.sample}</blockquote>}
      <div className="grid gap-2" role="group" aria-label="Choices">
        {round!.options.map((o, i) => {
          const chosen = run.picked === i;
          const isAnswer = round!.answer === i;
          const cls = run.phase === 'asking'
            ? 'border-white/15 text-white hover:border-[#EC612C]'
            : isAnswer ? 'border-emerald-400 bg-emerald-400/10 text-white' : chosen ? 'border-red-400 bg-red-400/10 text-white' : 'border-white/10 text-white/40';
          return (
            <button key={o} disabled={run.phase !== 'asking'} onClick={() => setRun(pick(run, i))}
              className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer disabled:cursor-default focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EC612C] ${cls}`}>
              {o}
            </button>
          );
        })}
      </div>
      {run.phase === 'feedback' && (
        <div role="status" className={`p-3 rounded-xl border ${right ? 'border-emerald-400/40 bg-emerald-400/5' : 'border-red-400/40 bg-red-400/5'}`}>
          <div className="flex items-center justify-between gap-2 mb-1">
            <p className="font-semibold text-white">{right ? 'Right.' : 'Not quite.'}</p>
            {call && <span key={run.streak} className="gaid-pop px-2 py-0.5 rounded-full bg-[#EC612C] text-black font-semibold">{call}</span>}
          </div>
          <p className="text-white/80 leading-relaxed">{round!.why}</p>
          <button onClick={() => setRun(next(run))} autoFocus className="mt-3 px-4 py-2 rounded-lg bg-[#EC612C] text-black font-semibold cursor-pointer">Next</button>
        </div>
      )}
    </div>
  );
};

export const GamesPanel: React.FC = () => {
  const [open, setOpen] = useState<Game | null>(null);
  const { progress, streak, level, record } = useGameProgress();
  if (open) {
    const suggestion = GAMES.find((g) => g.id !== open.id && (progress[g.id]?.stars ?? 0) < 3) ?? null;
    return <Player key={open.id} game={open} suggestion={suggestion} onPlay={setOpen} onExit={() => setOpen(null)} onDone={(stars, score) => record(open.id, stars, score)} />;
  }
  return (
    <div className="space-y-4 text-xs">
      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-white/50">Your safety level</p>
            <p className="text-white font-semibold text-sm">{level.name}</p>
          </div>
          <div className="text-right">
            <p className="text-white font-semibold text-sm">{streak.count} day{streak.count === 1 ? '' : 's'}</p>
            <p className="text-white/50">in a row</p>
          </div>
        </div>
        <div className="h-1.5 rounded bg-white/10" role="progressbar" aria-valuenow={level.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next level">
          <div className="h-1.5 rounded bg-[#EC612C] transition-all" style={{ width: `${level.pct}%` }} />
        </div>
        <p className="text-white/50">{level.nextName ? `${level.toNext} more star${level.toNext === 1 ? '' : 's'} to ${level.nextName}. ` : ''}{level.note} Miss a day and your streak survives once a week.</p>
      </div>
      <p className="text-white/60 leading-relaxed">Short practice rounds with pretend situations. You get the answer and the reason after every question, and missed ones come back so they stick.</p>
      <div className="grid gap-3">
        {GAMES.map((g) => {
          const p = progress[g.id];
          return (
            <button key={g.id} onClick={() => setOpen(g)} className="text-left p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#EC612C] transition-all cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EC612C]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white text-sm">{g.title}</span>
                <Stars n={p?.stars ?? 0} />
              </div>
              <p className="text-white/60 mt-1 leading-relaxed">{g.blurb}</p>
              <p className="text-white/40 mt-2">{g.rounds.length} questions, about {g.minutes} minutes{p ? `, played ${p.plays} time${p.plays === 1 ? '' : 's'}` : ''}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
