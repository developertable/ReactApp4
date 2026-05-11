"use client";

import { useQuiz } from "@/state/QuizContext";
import type { Question } from "@/data/questions";
import { VoteOption } from "./VoteOption";

type Props = {
  question: Question; // The question data to display
  index: number; // Position in the quiz (used for "Question N" label)
};

// VotingWidget — the main reusable widget.
// One component definition is rendered 20 times on the page, once per
// question. It pulls global state via useQuiz() so each instance knows
// independently whether its question has been voted on / revealed.
export function VotingWidget({ question, index }: Props) {
  const { state, dispatch } = useQuiz();

  // Pull this widget's slice of state from the global store
  const userVote = state.votes[question.id];
  const revealed = state.revealed[question.id] ?? false;
  const hasVoted = userVote !== undefined;

  // Vote handler — dispatches the action; the reducer updates the global store,
  // which causes both this widget and the ScorePanel to re-render.
  function handleVote(optionIndex: 0 | 1) {
    if (hasVoted) return; // Lock the answer once cast — no changing minds
    dispatch({ type: "VOTE", questionId: question.id, optionIndex });
  }

  const userIsCorrect = hasVoted && userVote === question.correctIndex;

  return (
    <article className="voting-widget" data-testid={`widget-${question.id}`}>
      <header className="widget-header">
        <span className="q-number">Question {index + 1}</span>
        {/* Correct/Incorrect badge appears only after the answer is revealed */}
        {revealed && (
          <span className={`badge ${userIsCorrect ? "ok" : "bad"}`}>
            {userIsCorrect ? "Correct" : "Incorrect"}
          </span>
        )}
      </header>

      <h2 className="prompt">{question.prompt}</h2>

      <div className="options">
        {question.options.map((label, i) => {
          const idx = i as 0 | 1;
          // Pass isCorrect=null until revealed so the option renders neutrally
          const isCorrect = revealed ? idx === question.correctIndex : null;
          return (
            <VoteOption
              key={i}
              letter={i === 0 ? "A" : "B"}
              label={label}
              onClick={() => handleVote(idx)}
              disabled={hasVoted}
              selected={userVote === idx}
              isCorrect={isCorrect}
            />
          );
        })}
      </div>

      {/* Educational explanation appears once the answer is revealed */}
      {revealed && (
        <div className="explanation" role="status">
          <strong>Why:</strong> {question.explanation}
        </div>
      )}
    </article>
  );
}
