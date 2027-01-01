export interface QuizRound {
  answerId: string;
  choiceIds: string[];
}

export const CHOICES_PER_ROUND = 4;

/** Side length of the square that quiz outlines are drawn in. */
export const SILHOUETTE_SIZE = 400;

/** Fisher-Yates; `random` can be replaced to get a repeatable order (e.g. a daily quiz). */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** One round per place, in random order, each with one right and three wrong choices. */
export function buildRounds(ids: readonly string[], random?: () => number): QuizRound[] {
  return shuffle(ids, random).map((answerId) => {
    const others = ids.filter((id) => id !== answerId);
    const wrong = shuffle(others, random).slice(0, CHOICES_PER_ROUND - 1);
    return { answerId, choiceIds: shuffle([answerId, ...wrong], random) };
  });
}
