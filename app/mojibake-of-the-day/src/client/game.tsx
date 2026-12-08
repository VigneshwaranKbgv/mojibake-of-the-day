import './index.css';

import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import { useGame } from './hooks/useGame';
import { Engine, type RunResult } from './engine';
import { themeFor, trailFor, twistFor } from '../shared/game/glitch';
import { isMuted, setMuted, unlockAudio } from './sound';
import { CommunityBar, Countdown, Leaderboard, ProfileCard } from './components';

type Phase = 'intro' | 'playing' | 'over';

const bar = (integrity: number) => {
  const filled = Math.round(integrity / 10);
  return '🟩'.repeat(filled) + '⬛'.repeat(10 - filled);
};

const shareText = (day: number, r: RunResult) =>
  `Glitch Exorcist #${day + 1} 👻 ${twistFor(day).name}\n${bar(r.integrity)} ${r.integrity}% integrity\nScore ${r.score.toLocaleString()} · ${r.exorcised} purged · combo ${r.bestCombo} ${r.survived ? '✅' : '💀'}`;

export const App = () => {
  const { state, error, newBest, reward, submitRun } = useGame();
  const [phase, setPhase] = useState<Phase>('intro');
  const [result, setResult] = useState<RunResult | null>(null);
  const [round, setRound] = useState(0);
  const [mute, setMute] = useState(isMuted());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const day = state?.day ?? 0;
  const loaded = state !== null;
  const level = state?.profile.level ?? 1;

  const onEnd = useCallback(
    (r: RunResult) => {
      setResult(r);
      setPhase('over');
      void submitRun({ score: r.score, exorcised: r.exorcised, bestCombo: r.bestCombo, survived: r.survived });
    },
    [submitRun]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const engine = new Engine(ctx, day, twistFor(day), themeFor(day).words, trailFor(level), onEnd);
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.resize(w, h);
    };
    fit();
    window.addEventListener('resize', fit);
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      engine.step((now - last) / 1000);
      last = now;
      engine.draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const down = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      engine.tap(e.clientX - rect.left, e.clientY - rect.top);
    };
    let dragging = false;
    const press = (e: PointerEvent) => {
      dragging = true;
      down(e);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const rect = canvas.getBoundingClientRect();
      engine.swipe(e.clientX - rect.left, e.clientY - rect.top);
    };
    const release = () => {
      dragging = false;
    };
    canvas.addEventListener('pointerdown', press);
    canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fit);
      canvas.removeEventListener('pointerdown', press);
      canvas.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', release);
    };
  }, [phase, round, day, level, onEnd]);

  const toggleMute = () => {
    setMuted(!mute);
    setMute(!mute);
  };

  const start = () => {
    unlockAudio();
    setResult(null);
    setRound((n) => n + 1);
    setPhase('playing');
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(shareText(day, result));
      showToast('Result copied. Paste it in the comments!');
    } catch {
      showToast('Could not copy. Select the result text instead.');
    }
  };

  if (error) return <p className="p-6 text-center text-red-400">{error}</p>;

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#05060f] text-gray-100 select-none">
      <button onClick={toggleMute} aria-label={mute ? 'Unmute' : 'Mute'} className="absolute bottom-3 right-3 z-10 rounded-full bg-black/50 px-3 py-1 text-lg cursor-pointer">{mute ? '🔇' : '🔊'}</button>
      {phase === 'playing' && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />}

      {phase === 'intro' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-5 text-center overflow-y-auto bg-gradient-to-b from-[#05060f] to-[#1a0834]">
          <p className="text-xs tracking-[0.3em] text-fuchsia-400 font-bold">DAILY RUN #{day + 1}</p>
          <h1 className="glitch-title text-4xl font-black" data-text="GLITCH EXORCIST">GLITCH EXORCIST</h1>
          <p className="max-w-xs text-sm text-gray-300">
            Words are rotting. Tap the <b className="text-rose-300">corrupted</b> ones, like <span className="font-mono">cafÃ©</span>. Leave <b className="text-cyan-300">clean</b> words, like <span className="font-mono">café</span>, alone. Tip: corruption always contains <b className="text-rose-300 font-mono">Ã</b>, <b className="text-rose-300 font-mono">Â</b> or <b className="text-rose-300 font-mono">â</b>. Level 1 is easy: clean words have no accents.
            Swipe to slice several at once. Gold power-ups: <b className="text-yellow-300">UTF-8</b> blasts all corruption, <b className="text-yellow-300">SLOW</b> slows time, <b className="text-yellow-300">2X</b> doubles score, <b className="text-yellow-300">SHIELD</b> blocks one mistake, <b className="text-yellow-300">FREEZE</b> stops time, <b className="text-yellow-300">HEAL</b> restores integrity, <b className="text-yellow-300">MAGNET</b> purges 5. Four levels, a boss, and chain reactions every 10 purges.
          </p>
          <p className="rounded-lg border border-yellow-500/50 bg-yellow-500/10 px-3 py-1 text-sm text-yellow-200">Today’s twist: <b>{twistFor(day).name}</b> · {twistFor(day).blurb}</p>
          <p className="text-sm text-cyan-200">Word pack: {themeFor(day).emoji} <b>{themeFor(day).name}</b></p>
          {state && <div className="w-full max-w-xs"><ProfileCard p={state.profile} /></div>}
          <button onClick={start} disabled={!loaded} className="rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 px-10 py-3 text-lg font-extrabold cursor-pointer shadow-[0_0_30px_#c026d3]">
            {loaded ? (state.plays > 0 ? 'PLAY AGAIN' : 'START') : 'Loading…'}
          </button>
          {state && (
            <div className="w-full max-w-xs flex flex-col gap-3 text-left">
              <CommunityBar cleansed={state.cleansed} goal={state.goal} />
              <Leaderboard rows={state.leaderboard} me={state.username} />
              {state.best > 0 && <p className="text-xs text-gray-400">Your best today: {state.best.toLocaleString()}{state.rank ? ` (rank ${state.rank})` : ''}</p>}
            </div>
          )}
        </div>
      )}

      {phase === 'over' && result && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center overflow-y-auto bg-gradient-to-b from-[#05060f] to-[#1a0834] anim-pop">
          <p className="text-sm font-bold tracking-widest" style={{ color: result.survived ? '#4ade80' : '#fb3b6a' }}>
            {result.survived ? 'SYSTEM SAVED' : 'SYSTEM CORRUPTED'}
          </p>
          <p className="text-6xl font-black text-white">{result.score.toLocaleString()}</p>
          {newBest && <p className="text-yellow-300 font-bold anim-pop">New personal best today!</p>}
          {reward && (
            <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-2 text-sm anim-pop">
              <p className="font-bold text-yellow-200">+{reward.xpGain} XP · +{reward.coinsGain} 🪙</p>
              {reward.dailyBonus > 0 && <p className="text-xs text-yellow-100">Daily bonus +{reward.dailyBonus} 🪙 (streak {state?.profile.streak ?? 1} 🔥)</p>}
              {reward.levelUp && <p className="font-black text-fuchsia-300">LEVEL UP! New trail unlocked ✨</p>}
            </div>
          )}
          <p className="text-sm text-gray-300">
            {result.exorcised} purged · best combo {result.bestCombo} · integrity {result.integrity}%
          </p>
          {state && (
            <div className="w-full max-w-xs flex flex-col gap-3 text-left mt-2">
              <ProfileCard p={state.profile} />
              <CommunityBar cleansed={state.cleansed} goal={state.goal} />
              <Leaderboard rows={state.leaderboard} me={state.username} />
              {state.rank && <p className="text-xs text-gray-400">Your rank today: {state.rank}</p>}
            </div>
          )}
          <div className="flex gap-3 mt-2">
            <button onClick={start} className="rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 px-6 py-2 font-bold cursor-pointer">Retry</button>
            <button onClick={copy} className="rounded-full bg-gray-700 hover:bg-gray-600 px-6 py-2 font-bold cursor-pointer">Copy result</button>
          </div>
          <p className="text-xs text-gray-400 max-w-xs">Tip: look for Ã, Â or â. That is the corruption.</p>
          <p className="text-xs text-gray-500">Next run in <Countdown /></p>
        </div>
      )}
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
