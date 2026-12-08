export type LeaderRow = { name: string; score: number };

export type Profile = { xp: number; coins: number; streak: number; level: number; title: string; prevXp: number; nextXp: number };

export type Reward = { xpGain: number; coinsGain: number; levelUp: boolean; dailyBonus: number };

export type StateResponse = {
  profile: Profile;
  day: number;
  username: string;
  best: number;
  rank: number | null;
  plays: number;
  leaderboard: LeaderRow[];
  cleansed: number;
  goal: number;
};

export type RunRequest = { score: number; exorcised: number; bestCombo: number; survived: boolean };

export type RunResponse = { type: 'run'; state: StateResponse; newBest: boolean; reward: Reward };
