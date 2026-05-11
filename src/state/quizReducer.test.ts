import {
  initialQuizState,
  quizReducer,
  getScore,
  getAnsweredCount,
} from "./quizReducer";
import type { Question } from "@/data/questions";

// Minimal fixture — keeps tests independent of the real question list
const fixture: Question[] = [
  {
    id: "a",
    prompt: "?",
    options: ["wrong", "right"],
    correctIndex: 1,
    explanation: "x",
  },
  {
    id: "b",
    prompt: "?",
    options: ["right", "wrong"],
    correctIndex: 0,
    explanation: "x",
  },
];

describe("quizReducer", () => {
  it("starts with empty votes and revealed maps", () => {
    expect(initialQuizState).toEqual({ votes: {}, revealed: {} });
  });

  it("VOTE records the vote and auto-reveals the answer", () => {
    const next = quizReducer(initialQuizState, {
      type: "VOTE",
      questionId: "a",
      optionIndex: 1,
    });
    expect(next.votes).toEqual({ a: 1 });
    expect(next.revealed).toEqual({ a: true });
  });

  it("REVEAL marks revealed without recording a vote", () => {
    const next = quizReducer(initialQuizState, {
      type: "REVEAL",
      questionId: "a",
    });
    expect(next.votes).toEqual({});
    expect(next.revealed).toEqual({ a: true });
  });

  it("RESET clears all state", () => {
    const seeded = {
      votes: { a: 0, b: 1 } as Record<string, 0 | 1>,
      revealed: { a: true, b: true },
    };
    expect(quizReducer(seeded, { type: "RESET" })).toEqual(initialQuizState);
  });

  it("HYDRATE replaces state with the payload", () => {
    const payload = {
      votes: { a: 1 } as Record<string, 0 | 1>,
      revealed: { a: true },
    };
    expect(
      quizReducer(initialQuizState, { type: "HYDRATE", state: payload }),
    ).toEqual(payload);
  });

  it("returns the same state for unknown actions", () => {
    // @ts-expect-error testing unknown action handling
    const next = quizReducer(initialQuizState, { type: "UNKNOWN" });
    expect(next).toBe(initialQuizState);
  });
});

describe("selectors", () => {
  it("getScore counts only correct votes", () => {
    const state = {
      votes: { a: 1, b: 1 } as Record<string, 0 | 1>, // a correct, b wrong
      revealed: { a: true, b: true },
    };
    expect(getScore(state, fixture)).toBe(1);
  });

  it("getScore returns 0 when no votes have been cast", () => {
    expect(getScore(initialQuizState, fixture)).toBe(0);
  });

  it("getAnsweredCount reflects vote count", () => {
    const state = {
      votes: { a: 1 } as Record<string, 0 | 1>,
      revealed: { a: true },
    };
    expect(getAnsweredCount(state)).toBe(1);
  });
});
