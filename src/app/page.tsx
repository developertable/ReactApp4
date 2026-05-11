import { questions } from "@/data/questions";
import { VotingWidget } from "@/components/VotingWidget";
import { ScorePanel } from "@/components/ScorePanel";

export default function HomePage() {
  return (
    <main className="page">
      <header className="page-header">
        <h1>How LLMs Actually Work</h1>
        <p className="subtitle">
          20 questions on the inner mechanics of large language models. Vote
          for the answer you think is right — then learn why.
        </p>
      </header>

      <ScorePanel />

      {/* The same VotingWidget component is reused for every question.
          State is shared globally via QuizContext. */}
      <section className="quiz-list">
        {questions.map((q, i) => (
          <VotingWidget key={q.id} question={q} index={i} />
        ))}
      </section>

      <footer className="page-footer">
        <p>ReactApp4 — Assignment 4 — Reusable Voting Widget</p>
      </footer>
    </main>
  );
}
