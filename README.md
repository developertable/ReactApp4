# ReactApp4 — LLM Internals Quiz (Reusable Voting Widget)

Assignment 4 for MWD4C (React Development) at triOS College.

A reusable voting widget that quizzes users on **how Large Language Models actually work** — 20 questions covering attention, backpropagation, sampling, tokenization, KV cache, RLHF, embeddings, and more. Each question has 2 options; after voting, the answer is revealed with a plain-English mechanical explanation.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **React Context + useReducer** for global state across components
- **localStorage** for vote persistence across reloads
- **Jest + React Testing Library** for unit & component tests

## Features (mapping to rubric)

| Feature | Where it lives |
|---|---|
| **Reusable component** | `<VotingWidget />` is rendered once per question (×20) with different props. Smaller reusable pieces: `<VoteOption />`, `<ScorePanel />`. |
| **Global state management** | `QuizProvider` (Context + `useReducer`) in `src/state/`. `VotingWidget` dispatches votes, `ScorePanel` reads progress and score — both consume the same global store. |
| **Unit testing** | 14 tests across `quizReducer.test.ts` (pure reducer logic) and `VotingWidget.test.tsx` (component behaviour). |

## Project structure

```
src/
├── app/
│   ├── layout.tsx           # Wraps app in QuizProvider
│   ├── page.tsx             # Renders all 20 questions through VotingWidget
│   └── globals.css
├── components/
│   ├── VotingWidget.tsx     # Main reusable widget
│   ├── VotingWidget.test.tsx
│   ├── VoteOption.tsx       # Reusable option button
│   └── ScorePanel.tsx       # Global score + progress display
├── data/
│   └── questions.ts         # 20 trivia questions
└── state/
    ├── quizReducer.ts       # Pure reducer + selectors
    ├── quizReducer.test.ts
    └── QuizContext.tsx      # Provider with localStorage persistence
```

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # run Jest test suite
npm run build    # production build
```

## Author

Rahul — MWD4C, triOS College.
