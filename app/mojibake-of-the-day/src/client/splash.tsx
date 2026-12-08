import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useGame } from './hooks/useGame';
import { twistFor } from '../shared/game/glitch';

export const Splash = () => {
  const { state } = useGame();
  return (
    <div className="flex flex-col justify-center items-center min-h-screen gap-3 p-4 bg-gradient-to-b from-[#05060f] to-[#1a0834] text-gray-100">
      <p className="text-xs tracking-[0.3em] text-fuchsia-400 font-bold">DAILY RUN{state ? ` #${state.day + 1}` : ''}</p>
      <h1 className="glitch-title text-3xl font-black text-center" data-text="GLITCH EXORCIST">GLITCH EXORCIST</h1>
      <p className="text-sm text-gray-300 text-center max-w-xs">
        Tap corrupted text <span className="font-mono text-rose-300">cafÃ©</span> to purge it. Leave clean <span className="font-mono text-cyan-200">café</span> alone. Spot the Ã, Â or â. 60 seconds.
      </p>
      {state && <p className="text-xs text-yellow-300">Today’s twist: {twistFor(state.day).name} · {twistFor(state.day).blurb}</p>}
      {state && state.best > 0 && <p className="text-xs text-green-300">Your best today: {state.best.toLocaleString()}</p>}
      <button
        className="rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 px-8 py-2 font-extrabold cursor-pointer shadow-[0_0_24px_#c026d3]"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {state && state.plays > 0 ? 'PLAY AGAIN' : 'PLAY'}
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
