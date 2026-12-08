import { garble, WRONG_ENCODINGS, type WrongEncoding } from "./mojibake";
import { CLUES, type Clue } from "./puzzles";

export type DailyPuzzle = {
  day: number;
  clue: Clue;
  garbled: string;
  culprit: WrongEncoding;
  choices: WrongEncoding[];
};

/** Whole days since 2026-01-01 UTC. Everyone on Reddit gets the same puzzle on the same UTC day. */
export function dayIndex(date: Date): number {
  return Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(2026, 0, 1)) / 86_400_000);
}

function pick<T>(items: readonly T[], index: number): T {
  const item = items[((index % items.length) + items.length) % items.length];
  if (item === undefined) throw new Error("empty puzzle list");
  return item;
}

export function puzzleFor(date: Date): DailyPuzzle {
  const day = dayIndex(date);
  const clue = pick(CLUES, day);
  const culprit = pick(WRONG_ENCODINGS, day * 7);
  return { day, clue, garbled: garble(clue.text, culprit), culprit, choices: [...WRONG_ENCODINGS] };
}
