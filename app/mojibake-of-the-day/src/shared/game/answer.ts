/** Lower-case, strip accents and anything that is not a letter or digit. */
export function normalizeAnswer(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

/** A guess is right if it equals an accepted answer, or contains one of 4+ characters ("it is the eiffel tower"). */
export function matchesAnswer(guess: string, answers: readonly string[]): boolean {
  const g = normalizeAnswer(guess);
  if (g.length === 0) return false;
  return answers.some((a) => {
    const n = normalizeAnswer(a);
    return g === n || (n.length >= 4 && g.includes(n));
  });
}
