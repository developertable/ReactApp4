// quizReducer — pure state-transition logic for the quiz.
// Kept separate from React/Context so it can be unit tested directly
// without rendering any components or dealing with browser APIs.
//
// "Pure" means: same input → same output, no side effects.
// This makes reasoning about state changes much easier and is the
// core philosophy behind reducer-based state management.

import type { Question } from "@/data/questions";

// VoteRecord maps a question's id to the index (0 or 1) the user chose.
// Using question id as the key (rather than array index) keeps votes
// stable even if questions are reordered later.
export type VoteRecord = Record<string, 0 | 1>;

export type QuizState = {
  votes: VoteRecord; // Which option the user picked, per question
  revealed: Record<string, boolean>; // Whether the answer is shown, per question
};

// Discriminated union — each action type carries only the payload it needs.
// TypeScript narrows the type inside each switch case automatically.
export type QuizAction =
  | { type: "VOTE"; questionId: string; optionIndex: 0 | 1 }
  | { type: "REVEAL"; questionId: string }
  | { type: "RESET" }
  | { type: "HYDRATE"; state: QuizState };

export const initialQuizState: QuizState = {
  votes: {},
  revealed: {},
};

// The reducer takes current state + an action and returns NEW state.
// Never mutate the input — always return a fresh object so React can
// detect the change via reference equality.
export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "VOTE":
      // Record the vote AND auto-reveal the answer in one transition.
      // Doing both atomically means there's no in-between state where
      // a vote exists but the answer isn't yet revealed.
      return {
        ...state,
        votes: { ...state.votes, [action.questionId]: action.optionIndex },
        revealed: { ...state.revealed, [action.questionId]: true },
      };

    case "REVEAL":
      // Mark a question as revealed without recording a vote.
      // Useful for a future "Show me the answer" feature.
      return {
        ...state,
        revealed: { ...state.revealed, [action.questionId]: true },
      };

    case "RESET":
      // Wipe all progress — used by the Reset button in ScorePanel
      return initialQuizState;

    case "HYDRATE":
      // Replace the entire state from a persisted snapshot.
      // Used on app load to restore votes from localStorage.
      return action.state;

    default:
      // Unknown action — return state unchanged (defensive)
      return state;
  }
}

// Selectors — derive computed values from state.
// Keeping these as pure functions (instead of storing computed values
// in state) means they're always in sync with the underlying votes.

// Count how many of the user's votes match the correct answer
export function getScore(state: QuizState, allQuestions: Question[]): number {
  return allQuestions.reduce((score, q) => {
    const vote = state.votes[q.id];
    return vote === q.correctIndex ? score + 1 : score;
  }, 0);
}

// Count how many questions the user has answered (regardless of correctness)
export function getAnsweredCount(state: QuizState): number {
  return Object.keys(state.votes).length;
}
