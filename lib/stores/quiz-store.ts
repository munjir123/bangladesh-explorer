import { create } from 'zustand';
import { buildRounds, type QuizRound } from '@/lib/quiz';

interface QuizState {
  rounds: QuizRound[];
  roundIndex: number;
  /** The choice made in the current round, or null while the question is open. */
  pickedId: string | null;
  score: number;
  start: (ids: readonly string[]) => void;
  pick: (id: string) => void;
  next: () => void;
}

// TODO(roadmap: gamification): persist best scores and streaks, then sync them to user accounts.
// TODO(roadmap: multiplayer): drive `pick` and `next` from a realtime channel.
export const useQuizStore = create<QuizState>()((set) => ({
  rounds: [],
  roundIndex: 0,
  pickedId: null,
  score: 0,
  start: (ids) => set({ rounds: buildRounds(ids), roundIndex: 0, pickedId: null, score: 0 }),
  pick: (id) =>
    set((state) => {
      const round = state.rounds[state.roundIndex];
      if (!round || state.pickedId) return state;
      return { pickedId: id, score: state.score + (id === round.answerId ? 1 : 0) };
    }),
  next: () => set((state) => ({ roundIndex: state.roundIndex + 1, pickedId: null })),
}));
