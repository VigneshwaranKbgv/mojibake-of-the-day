import { garble, type WrongEncoding } from './mojibake';
import type { Profile } from '../api';

/** Deterministic PRNG, so everybody gets the same run on the same day. */
export const seededRandom = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Words with accents or symbols, so they really corrupt when read with the wrong encoding. */
export const WORDS = [
  'café', 'naïve', 'señor', 'über', 'crème', 'jalapeño', 'façade', 'déjà vu', 'résumé', 'piñata',
  'fiancé', 'smörgås', 'coöperate', 'Zoë', 'São Paulo', 'Düsseldorf', 'à la carte', '£50', '€20', '“quote”',
  '—dash', 'Ångström', 'mañana', 'élan', 'Beyoncé', 'Citroën', 'Łódź', 'Málaga',
] as const;

export const CORRUPTING: WrongEncoding = 'windows-1252';

export const corrupt = (word: string): string => garble(word, CORRUPTING);

export const RUN_SECONDS = 60;
/** Upper bound the server accepts for one run. Real runs score well below this. */
export const MAX_SCORE = 30000;
/** Community goal: total glitches exorcised by everyone on a day. */
export const COMMUNITY_GOAL = 2000;

export const dailySeed = (day: number): number => (day + 1) * 2654435761;

export type Twist = { name: string; blurb: string; speed: number; spawn: number; powers: boolean; shields: number; swayFrom: number; bossHp: number };

const BASE_TWIST: Twist = { name: 'TURBO', blurb: 'Everything falls 25% faster', speed: 1.25, spawn: 1, powers: true, shields: 0, swayFrom: 3, bossHp: 10 };

/** One rule change per day, rotating weekly, so each daily post plays differently. */
export const TWISTS: readonly Twist[] = [
  BASE_TWIST,
  { name: 'CHILL', blurb: 'Slower fall, fewer blocks. Read carefully', speed: 0.85, spawn: 1.15, powers: true, shields: 0, swayFrom: 3, bossHp: 10 },
  { name: 'DROUGHT', blurb: 'No power-ups today', speed: 1, spawn: 1, powers: false, shields: 0, swayFrom: 3, bossHp: 10 },
  { name: 'FORTIFIED', blurb: 'Start with 2 shields', speed: 1, spawn: 1, powers: true, shields: 2, swayFrom: 3, bossHp: 10 },
  { name: 'SWAMP', blurb: 'Blocks sway from the very start', speed: 1, spawn: 1, powers: true, shields: 0, swayFrom: 1, bossHp: 10 },
  { name: 'SWARM', blurb: 'Far more blocks, same time', speed: 1, spawn: 0.72, powers: true, shields: 0, swayFrom: 3, bossHp: 10 },
  { name: 'TITAN', blurb: 'The boss has 18 HP', speed: 1, spawn: 1, powers: true, shields: 0, swayFrom: 3, bossHp: 18 },
];

export const twistFor = (day: number): Twist => TWISTS[((day % TWISTS.length) + TWISTS.length) % TWISTS.length] ?? BASE_TWIST;

export type Theme = { name: string; emoji: string; words: readonly string[] };

/** Daily word pack. Every word has an accent or symbol, so it really corrupts. */
export const THEMES: readonly Theme[] = [
  { name: 'Food', emoji: '🥐', words: ['crème brûlée', 'café au lait', 'jalapeño', 'pâté', 'soufflé', 'sauté', 'crêpe', 'éclair', 'tiramisù', 'açaí', 'entrée', 'flambé', 'gâteau', 'crème fraîche', 'smörgåsbord', 'pão de queijo', 'piña colada', 'rosé', 'àla carte', 'purée'] },
  { name: 'Travel', emoji: '✈️', words: ['São Paulo', 'Zürich', 'Málaga', 'Reykjavík', 'Bogotá', 'Kraków', 'Düsseldorf', 'Montréal', 'Curaçao', 'Århus', 'Łódź', 'Cádiz', 'Genève', 'Brasília', 'İstanbul', 'Québec', 'Côte d’Azur', 'Málaga', 'Ñuñoa', 'Tōkyō'] },
  { name: 'Names', emoji: '🧑', words: ['Zoë', 'Beyoncé', 'Renée', 'Søren', 'José', 'Chloé', 'Jürgen', 'Mikaël', 'Björk', 'François', 'Hélène', 'André', 'Müller', 'Dvořák', 'Lukáš', 'Sinéad', 'Penélope', 'Zoë Kravitz', 'Chloë', 'Ångel'] },
  { name: 'Music & Film', emoji: '🎬', words: ['Für Elise', 'Mötley Crüe', 'Sigur Rós', 'Señorita', 'Amélie', 'Bohème', 'Café del Mar', 'Les Misérables', 'Pokémon', 'Léon', 'Désolé', 'Ça Ira', 'Fräulein', 'Ålesund', 'Mañana', 'Cinéma', 'Carnaval', 'Pelé', 'Beyoncé', 'Sérénade'] },
  { name: 'Symbols & Money', emoji: '💶', words: ['£50', '€20', '¥100', '“quote”', '‘hi’', '—dash', '©2026', '™', '½ price', '25°C', '№5', 'Ångström', 'µ-service', '¿qué?', '¡hola!', '…wait', '§12', '±3', '÷2', '×4'] },
];

export const themeFor = (day: number): Theme => THEMES[((day % THEMES.length) + THEMES.length) % THEMES.length] ?? THEMES[0] ?? { name: 'Mixed', emoji: '🔤', words: WORDS };

export const levelFor = (xp: number): number => Math.floor(Math.sqrt(xp / 60)) + 1;
const xpAt = (level: number): number => (level - 1) ** 2 * 60;
const TITLES = ['Rookie', 'Hex Breaker', 'Exorcist', 'Glitch Hunter', 'Byte Slayer', 'Decode Demon', 'Unicode Legend'];
export const TRAILS = ['#e0f2fe', '#fde68a', '#86efac', '#f0abfc', '#fb923c', 'rainbow'];
export const trailFor = (level: number): string => TRAILS[Math.min(level, TRAILS.length) - 1] ?? '#e0f2fe';

export const profileOf = (xp: number, coins: number, streak: number): Profile => {
  const level = levelFor(xp);
  return { xp, coins, streak, level, title: TITLES[Math.min(level, TITLES.length) - 1] ?? 'Rookie', prevXp: xpAt(level), nextXp: xpAt(level + 1) };
};
