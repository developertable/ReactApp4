"use client";

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import {
  initialQuizState,
  quizReducer,
  type QuizAction,
  type QuizState,
} from "./quizReducer";

// Key used in localStorage to save/restore quiz progress between sessions
const STORAGE_KEY = "reactapp4-quiz-state";

// The shape of the context value. Components consuming the context
// receive both the current state and the dispatch function for actions.
type QuizContextValue = {
  state: QuizState;
  dispatch: React.Dispatch<QuizAction>;
};

// Create the context. Default value is null so we can detect when a
// component tries to use it outside of a QuizProvider (see useQuiz below).
const QuizContext = createContext<QuizContextValue | null>(null);

// QuizProvider — wraps the app and provides global quiz state.
// Combines useReducer (for state transitions) with two useEffect hooks
// (for hydration and persistence). Anything inside this provider can
// read the state and dispatch actions via the useQuiz() hook.
export function QuizProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, initialQuizState);

  // Hydrate from localStorage on first client render only.
  // The empty dependency array [] ensures this runs exactly once after mount.
  // We run it inside useEffect (not during render) because localStorage
  // is a browser API and isn't available during server-side rendering.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as QuizState;
        dispatch({ type: "HYDRATE", state: parsed });
      }
    } catch {
      // Corrupted JSON in storage — ignore and start fresh rather than crash
    }
  }, []);

  // Persist to localStorage every time state changes.
  // [state] dependency array means this re-runs on every dispatch.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded or storage disabled — fail silently
    }
  }, [state]);

  return (
    <QuizContext.Provider value={{ state, dispatch }}>
      {children}
    </QuizContext.Provider>
  );
}

// Custom hook — gives consumers a clean way to access the context.
// Throws a clear error if used outside <QuizProvider>, which catches
// developer mistakes early instead of producing confusing null errors.
export function useQuiz(): QuizContextValue {
  const ctx = useContext(QuizContext);
  if (!ctx) {
    throw new Error("useQuiz must be used inside a <QuizProvider>");
  }
  return ctx;
}
