"use client";

import { useQuiz } from "@/state/QuizContext";
import { getAnsweredCount, getScore } from "@/state/quizReducer";
import { questions } from "@/data/questions";

// ScorePanel — displays live progress and score, plus a Reset button.
// This component does NOT manage any state of its own. It subscribes to the
// global QuizContext via useQuiz() and re-renders automatically whenever
// any VotingWidget dispatches a VOTE action. This proves "state management
// across components" — one component writes, another reads, no prop drilling.
export function ScorePanel() {
  const { state, dispatch } = useQuiz();

  // Derived values are computed on the fly from state rather than stored.
  // Storing derived data leads to bugs when the source updates but the
  // derived copy doesn't — selectors avoid that entire class of bugs.
  const answered = getAnsweredCount(state);
  const score = getScore(state, questions);
  const total = questions.length;
  const percent = answered === 0 ? 0 : Math.round((score / answered) * 100);

  return (
    <aside className="score-panel">
      <div className="score-row">
        <span className="score-label">Answered</span>
        <span className="score-value">
          {answered} / {total}
        </span>
      </div>
      <div className="score-row">
        <span className="score-label">Correct</span>
        <span className="score-value">
          {score} {answered > 0 && <small>({percent}%)</small>}
        </span>
      </div>

      {/* Visual progress bar — width scales with answered/total ratio */}
      <div className="progress-bar" aria-label="Quiz progress">
        <div
          className="progress-fill"
          style={{ width: `${(answered / total) * 100}%` }}
        />
      </div>

      {/* Reset button only shown after the user has voted at least once */}
      {answered > 0 && (
        <button
          type="button"
          className="reset-btn"
          onClick={() => {
            // Confirm before wiping progress — easy to mis-tap
            if (window.confirm("Reset all answers and start over?")) {
              dispatch({ type: "RESET" });
            }
          }}
        >
          Reset Quiz
        </button>
      )}
    </aside>
  );
}
