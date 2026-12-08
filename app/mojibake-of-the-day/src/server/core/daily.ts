import { redis } from '@devvit/web/server';
import { dayIndex } from '../../shared/game/daily';
import { COMMUNITY_GOAL, levelFor, MAX_SCORE, profileOf } from '../../shared/game/glitch';
import type { Profile, Reward, RunRequest, StateResponse } from '../../shared/api';

const lbKey = (day: number) => `gx1:${day}:lb`;
const cleansedKey = (day: number) => `gx1:${day}:cleansed`;
const playsKey = (day: number, user: string) => `gx1:${day}:plays:${user}`;

export const today = (): number => dayIndex(new Date());

const profileKey = (user: string) => `gx1:profile:${user}`;

const readProfile = async (user: string): Promise<Profile> => {
  const h = await redis.hGetAll(profileKey(user));
  return profileOf(Number(h.xp ?? 0), Number(h.coins ?? 0), Number(h.streak ?? 0));
};

export const readState = async (user: string): Promise<StateResponse> => {
  const day = today();
  const [profile, top, best, count, cleansed, plays] = await Promise.all([
    readProfile(user),
    redis.zRange(lbKey(day), 0, 9, { by: 'rank', reverse: true }),
    redis.zScore(lbKey(day), user),
    redis.zCard(lbKey(day)),
    redis.get(cleansedKey(day)),
    redis.get(playsKey(day, user)),
  ]);
  let rank: number | null = null;
  if (best !== undefined) {
    const asc = await redis.zRank(lbKey(day), user);
    rank = asc === undefined ? null : count - asc;
  }
  return {
    day,
    profile,
    username: user,
    best: best ?? 0,
    rank,
    plays: Number(plays ?? 0),
    leaderboard: top.map((r) => ({ name: r.member, score: r.score })),
    cleansed: Number(cleansed ?? 0),
    goal: COMMUNITY_GOAL,
  };
};

const clampInt = (n: number, max: number) => Math.max(0, Math.min(max, Math.floor(n)));

export const isRunRequest = (v: unknown): v is RunRequest =>
  typeof v === 'object' &&
  v !== null &&
  'score' in v &&
  'exorcised' in v &&
  'bestCombo' in v &&
  typeof v.score === 'number' &&
  typeof v.exorcised === 'number' &&
  typeof v.bestCombo === 'number' &&
  'survived' in v &&
  typeof v.survived === 'boolean' &&
  Number.isFinite(v.score) &&
  Number.isFinite(v.exorcised);

export const recordRun = async (user: string, run: RunRequest): Promise<{ state: StateResponse; newBest: boolean; reward: Reward }> => {
  const day = today();
  const score = clampInt(run.score, MAX_SCORE);
  const exorcised = clampInt(run.exorcised, 200);
  const previous = (await redis.zScore(lbKey(day), user)) ?? 0;
  const newBest = score > previous;
  if (newBest) await redis.zAdd(lbKey(day), { member: user, score });
  await Promise.all([redis.incrBy(cleansedKey(day), exorcised), redis.incrBy(playsKey(day, user), 1)]);
  const h = await redis.hGetAll(profileKey(user));
  const oldXp = Number(h.xp ?? 0);
  const lastDay = Number(h.lastDay ?? -1);
  const firstToday = lastDay !== day;
  const streak = firstToday ? (lastDay === day - 1 ? Number(h.streak ?? 0) + 1 : 1) : Number(h.streak ?? 0);
  const dailyBonus = firstToday ? 25 + Math.min(streak, 7) * 5 : 0;
  const xpGain = Math.floor(score / 10) + exorcised + (firstToday ? 50 : 0);
  const coinsGain = Math.floor(exorcised / 4) + (run.survived ? 15 : 0) + dailyBonus;
  const xp = oldXp + xpGain;
  await redis.hSet(profileKey(user), { xp: String(xp), coins: String(Number(h.coins ?? 0) + coinsGain), streak: String(streak), lastDay: String(day) });
  const reward: Reward = { xpGain, coinsGain, dailyBonus, levelUp: levelFor(xp) > levelFor(oldXp) };
  return { state: await readState(user), newBest, reward };
};
