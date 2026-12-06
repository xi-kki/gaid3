import React, { useEffect, useState } from 'react';
import { GAMES } from '../games';
import { Game, Run, current, next, pick, start, summary } from '../games/engine';
import { useGameProgress } from '../hooks/useGameProgress';

const Stars: React.FC<{ n: number }> = ({ n }) => (
  <span aria-label={`${n} of 3 stars`} className="tracking-widest">
    {[1, 2, 3].map((i) => (
      <span key={i} className={i <= n ? 'text-[#EC612C]' : 'text-white/20'}>★</span>
    ))}
  </span>
);

const Player: React.FC<{ game: Game; onExit: () => void; onDone: (stars: number, score: number) => void }> = ({ game, onExit, onDone }) => {
  const [run, setRun] = useState<Run>(() => start(game));
  const round = run.phase === 'summary' ? null : current(run);
  const s = summary(run);

  useEffect(() => {
    if (run.phase === 'summary') onDone(s.stars, s.score);
    // report once when the run ends
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run.phase]);

  if (run.phase === 'summary') {
    return (
      <div className="space-y-5 text-center py-6">
        <Stars n={s.stars} />
        <h3 className="text-lg font-bold text-white font-poppins">{s.stars === 3 ? 'Sharp eyes!' : s.stars === 2 ? 'Nicely done' : 'You finished it'}</h3>
        <p className="text-white/70 text-sm">{s.score} of {s.total} right on the first try ({s.accuracy}%). Longest streak: {s.bestStreak}.</p>
        <div className="flex justify-center gap-2">
          <button onClick={() => setRun(start(game))} className="px-4 py-2 rounded-lg bg-[#EC612C] text-black font-semibold text-xs cursor-pointer">Play again</button>
          <button onClick={onExit} className="px-4 py-2 rounded-lg border border-white/15 text-white/80 text-xs cursor-pointer">All games</button>
        </div>
      </div>
    );
  }

  const right = run.picked === round!.answer;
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
          <p className="font-semibold text-white mb-1">{right ? 'Right.' : 'Not quite.'}</p>
          <p className="text-white/80 leading-relaxed">{round!.why}</p>
          <button onClick={() => setRun(next(run))} autoFocus className="mt-3 px-4 py-2 rounded-lg bg-[#EC612C] text-black font-semibold cursor-pointer">Next</button>
        </div>
      )}
    </div>
  );
};

export const GamesPanel: React.FC = () => {
  const [open, setOpen] = useState<Game | null>(null);
  const { progress, record } = useGameProgress();
  if (open) return <Player game={open} onExit={() => setOpen(null)} onDone={(stars, score) => record(open.id, stars, score)} />;
  return (
    <div className="space-y-4 text-xs">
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
