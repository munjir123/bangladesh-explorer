export type QuizMode = 'divisions' | 'districts';

/** Rounds per game. There are only eight divisions, so that quiz asks about all of them. */
export const ROUNDS: Record<QuizMode, number> = { divisions: 8, districts: 10 };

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

/** Picks `count` different places, each with one right and three wrong choices. */
export function buildRounds(
  ids: readonly string[],
  count: number,
  random?: () => number,
): QuizRound[] {
  const answers = shuffle(ids, random).slice(0, count);
  return answers.map((answerId) => {
    const others = ids.filter((id) => id !== answerId);
    const wrong = shuffle(others, random).slice(0, CHOICES_PER_ROUND - 1);
    return { answerId, choiceIds: shuffle([answerId, ...wrong], random) };
  });
}
