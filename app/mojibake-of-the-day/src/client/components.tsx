import { useEffect, useState } from 'react';
import type { LeaderRow, Profile } from '../shared/api';

const untilMidnightUtc = (): string => {
  const now = new Date();
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const s = Math.max(0, Math.floor((next - now.getTime()) / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
};

export const Countdown = () => {
  const [left, setLeft] = useState(untilMidnightUtc());
  useEffect(() => {
    const id = setInterval(() => setLeft(untilMidnightUtc()), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="font-mono">{left}</span>;
};

export const CommunityBar = ({ cleansed, goal }: { cleansed: number; goal: number }) => {
  const pct = Math.min(100, Math.round((cleansed / goal) * 100));
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-gray-300 mb-1">
        <span>Community purge</span>
        <span>
          {cleansed.toLocaleString()} / {goal.toLocaleString()} glitches {pct >= 100 ? '· CLEANSED! 🎉' : ''}
        </span>
      </div>
      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-fuchsia-500 to-green-400 transition-all duration-700" style={{ width: `${Math.max(2, pct)}%` }} />
      </div>
    </div>
  );
};

export const Leaderboard = ({ rows, me }: { rows: LeaderRow[]; me: string }) => (
  <div className="w-full">
    <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">Today’s top exorcists</p>
    {rows.length === 0 && <p className="text-sm text-gray-400">No scores yet. Be the first!</p>}
    {rows.map((r, i) => (
      <div key={r.name} className={`flex justify-between text-sm py-0.5 ${r.name === me ? 'text-green-300 font-bold' : 'text-gray-200'}`}>
        <span>
          {['👑', '🥈', '🥉'][i] ?? `${i + 1}.`} u/{r.name}
        </span>
        <span className="font-mono">{r.score.toLocaleString()}</span>
      </div>
    ))}
  </div>
);

export const ProfileCard = ({ p }: { p: Profile }) => {
  const pct = Math.min(100, Math.round(((p.xp - p.prevXp) / Math.max(1, p.nextXp - p.prevXp)) * 100));
  return (
    <div className="w-full rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-2">
      <div className="flex justify-between text-sm">
        <span className="font-bold text-fuchsia-200">Lv {p.level} · {p.title}</span>
        <span className="text-yellow-300">🪙 {p.coins} · 🔥 {p.streak}d</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 transition-all duration-700" style={{ width: `${Math.max(3, pct)}%` }} />
      </div>
      <p className="mt-0.5 text-[10px] text-gray-400">{p.xp - p.prevXp} / {p.nextXp - p.prevXp} XP to next level</p>
    </div>
  );
};
