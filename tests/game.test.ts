import { describe, expect, it } from "vitest";
import { garble, isGarblable, ungarble, WRONG_ENCODINGS } from "../app/mojibake-of-the-day/src/shared/game/mojibake";
import { CLUES } from "../app/mojibake-of-the-day/src/shared/game/puzzles";
import { dayIndex, puzzleFor } from "../app/mojibake-of-the-day/src/shared/game/daily";
import { matchesAnswer, normalizeAnswer } from "../app/mojibake-of-the-day/src/shared/game/answer";

describe("garble", () => {
  it("leaves pure ASCII unchanged", () => {
    expect(garble("Hello world", "windows-1252")).toBe("Hello world");
  });
  it("produces classic UTF-8-as-Latin-1 mojibake", () => {
    expect(garble("é", "windows-1252")).toBe("Ã©");
  });
});

describe("ungarble", () => {
  it("undoes the damage exactly for every clue and every encoding", () => {
    for (const c of CLUES) {
      for (const e of WRONG_ENCODINGS) {
        expect(ungarble(garble(c.text, e), e), `${c.text} / ${e}`).toBe(c.text);
      }
    }
  });
  it("gives gibberish, not the original, when the wrong encoding is used", () => {
    const g = garble("Où est la bibliothèque ?", "windows-1252");
    expect(ungarble(g, "koi8-r")).not.toBe("Où est la bibliothèque ?");
  });
});

describe("clues", () => {
  it("every clue is garbled by every encoding and has hint, prompt and answers", () => {
    for (const c of CLUES) {
      for (const e of WRONG_ENCODINGS) expect(isGarblable(c.text, e), `${c.text} / ${e}`).toBe(true);
      expect(c.answers.length).toBeGreaterThan(0);
      expect(c.hint.length).toBeGreaterThan(0);
      expect(c.prompt.length).toBeGreaterThan(0);
    }
  });
});

describe("answers", () => {
  it("ignores case, accents and punctuation", () => {
    expect(normalizeAnswer("  Éiffel Tower! ")).toBe("eiffeltower");
  });
  it("accepts exact and sentence-style answers", () => {
    expect(matchesAnswer("eiffel tower", ["Eiffel Tower"])).toBe(true);
    expect(matchesAnswer("I think it is the Eiffel Tower", ["Eiffel Tower"])).toBe(true);
    expect(matchesAnswer("spider man", ["Spider-Man"])).toBe(true);
    expect(matchesAnswer("Fuji", ["Japan", "Mount Fuji", "Fuji"])).toBe(true);
  });
  it("rejects wrong, empty and too-short partial matches", () => {
    expect(matchesAnswer("louvre", ["Eiffel Tower"])).toBe(false);
    expect(matchesAnswer("   ", ["Pizza"])).toBe(false);
    expect(matchesAnswer("sunny", ["Sun"])).toBe(false);
  });
});

describe("daily", () => {
  it("is deterministic per UTC day and changes the next day", () => {
    const a = puzzleFor(new Date("2026-12-01T05:00:00Z"));
    expect(puzzleFor(new Date("2026-12-01T23:59:00Z"))).toEqual(a);
    expect(puzzleFor(new Date("2026-12-02T00:01:00Z")).day).toBe(a.day + 1);
  });
  it("puzzle garbled text really comes from its culprit and can be decoded", () => {
    const p = puzzleFor(new Date("2026-12-05T00:00:00Z"));
    expect(p.garbled).not.toBe(p.clue.text);
    expect(ungarble(p.garbled, p.culprit)).toBe(p.clue.text);
    expect(p.choices).toContain(p.culprit);
  });
  it("dayIndex starts at 0 on 2026-01-01", () => {
    expect(dayIndex(new Date("2026-01-01T12:00:00Z"))).toBe(0);
  });
});
