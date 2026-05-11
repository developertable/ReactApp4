# ReactApp4 — How Everything Works

A complete walkthrough of the LLM Internals Quiz project — what every file does, why it's structured this way, and the React concepts behind each decision. Read this end-to-end and you'll understand not just *what* the code does, but *why* it's written that way.

---

## Table of contents

1. [Assignment requirements check](#1-assignment-requirements-check)
2. [The big picture](#2-the-big-picture)
3. [Concept primer — the four ideas you need](#3-concept-primer--the-four-ideas-you-need)
4. [File-by-file walkthrough](#4-file-by-file-walkthrough)
5. [How a single vote flows through the app](#5-how-a-single-vote-flows-through-the-app)
6. [Why we chose each approach (and what we rejected)](#6-why-we-chose-each-approach-and-what-we-rejected)
7. [Testing strategy](#7-testing-strategy)
8. [If you wanted to extend this](#8-if-you-wanted-to-extend-this)

---

## 1. Assignment requirements check

The assignment asks for a **reusable voting widget** demonstrating three things from Ch. 10–12 of the Rippon textbook:

| Requirement | Where it lives | How |
|---|---|---|
| **Reusability** (Ch. 11) | `VotingWidget.tsx`, `VoteOption.tsx`, `ScorePanel.tsx` | One `VotingWidget` definition is rendered 20 times for 20 different questions. `VoteOption` is itself reused twice inside every widget. None of these components hard-code their data. |
| **State management across components** (Ch. 10) | `QuizContext.tsx`, `quizReducer.ts` | Global state is held in React Context. `VotingWidget` *writes* votes; `ScorePanel` *reads* score and progress — both look at the same store, no prop drilling. |
| **Unit testing** (Ch. 12) | `quizReducer.test.ts`, `VotingWidget.test.tsx` | 14 tests covering pure reducer logic and component behaviour with React Testing Library. |
| Code commented appropriately | Every `.ts` / `.tsx` file | Each meaningful block has a brief "why" comment, not noise. |
| Next.js + React + TypeScript + Git | Whole project | Stack matches the assignment's listed software exactly. |

**One remaining task on your side:** create the GitHub repo named exactly `ReactApp4`, push the code, and submit the link.

---

## 2. The big picture

The app is a single-page quiz. On load you see 20 stacked questions about how LLMs actually work. For each question you pick option A or B — once you click, the answer is locked in, the correct option turns green, the wrong one (if you picked it) turns red, and a plain-English explanation appears underneath. A sticky panel at the top shows your live score and progress. Refresh the page and your votes persist.

Visually, it looks like this:

```
┌────────────────────────────────────────┐
│  How LLMs Actually Work                │
│  20 questions on inner mechanics...    │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│  ScorePanel  (sticky)                  │
│  Answered: 3 / 20                      │
│  Correct:  2  (66%)                    │
│  ▓▓▓░░░░░░░░░░░░░░░░░░░  [Reset Quiz] │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│  VotingWidget × 20                     │
│  Question 1                            │
│  When ChatGPT writes a sentence...?    │
│   ┌──────────────────────────────────┐ │
│   │ A  It looks up the answer...    │ │
│   └──────────────────────────────────┘ │
│   ┌──────────────────────────────────┐ │
│   │ B  It predicts the most likely.. │ │
│   └──────────────────────────────────┘ │
│  [explanation appears here on vote]   │
└────────────────────────────────────────┘
```

Three pieces do all the work:

- **`VotingWidget`** — the reusable card that renders one question and handles its vote.
- **`QuizContext`** — the global brain. Holds every vote and every "is this revealed?" flag.
- **`ScorePanel`** — passive observer. Reads the brain, displays score and progress.

That's it. Everything else is supporting code or styling.

---

## 3. Concept primer — the four ideas you need

If any of these aren't fully solid in your head, this section will plug the gaps. They're the foundation of everything in the project.

### 3.1 Components and props

A React **component** is just a function that returns JSX. **Props** are the function's arguments.

```tsx
function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}</h1>;
}

// Used three times — same function, different inputs:
<Greeting name="Rahul" />
<Greeting name="Alka" />
<Greeting name="Stu" />
```

This is the heart of **reusability**. You write the component once and use it everywhere with different props. In our project, `VotingWidget` is `Greeting` on steroids — it takes a `question` prop and renders 20 times for 20 different questions.

### 3.2 State and re-rendering

**State** is data that changes over time and that React watches. When state changes, React re-renders the components that depend on it — automatically.

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

`useState` gives you back two things: the current value and a setter function. Calling the setter triggers a re-render. You never modify state directly (`count = count + 1` would do nothing) — you always go through the setter.

**Why this matters:** in our app, when you click a vote option, we update state. React notices, re-renders the widget (which now shows the explanation), AND re-renders the `ScorePanel` (which now shows an updated score). One state change → multiple components updated → no manual coordination.

### 3.3 useReducer — useState's bigger sibling

When state has multiple fields and multiple ways it can change, `useState` gets messy. `useReducer` is the structured alternative.

```tsx
const [state, dispatch] = useReducer(reducer, initialState);
```

Three pieces:

- **State** — a single object holding everything you care about.
- **Reducer** — a pure function that takes (current state, action) and returns new state.
- **Action** — a description of what happened, like `{ type: "VOTE", questionId: "q1", optionIndex: 1 }`.

Instead of calling setters scattered everywhere, components describe *what happened* (dispatch an action) and a single function decides how state should change. This pattern comes from **Redux** and is now built into React.

It looks like this in our project:

```ts
// You don't say "set votes[q1] to 1"
// You say "this happened: a vote was cast"
dispatch({ type: "VOTE", questionId: "q1", optionIndex: 1 });

// Then the reducer figures out the new state:
function quizReducer(state, action) {
  switch (action.type) {
    case "VOTE":
      return { ...state, votes: { ...state.votes, [action.questionId]: action.optionIndex } };
    // ... more cases
  }
}
```

**Why this is better than 20 useState calls:** all the "how votes change" logic is in *one* place. You can read the reducer top-to-bottom and understand every possible state transition. It's also trivially testable — pass it a state and an action, check the output. No React needed.

### 3.4 Context — global state without prop drilling

Imagine `App` → `Page` → `Section` → `Card` → `Button`, and the button needs to know the current user. With pure props, you'd pass `user` through every level even though only the button uses it. That's **prop drilling** and it's miserable.

**Context** lets you skip the middlemen:

```tsx
const UserContext = createContext(null);

// At the top:
<UserContext.Provider value={currentUser}>
  <Page />
</UserContext.Provider>

// Anywhere deep inside, no props needed:
function Button() {
  const user = useContext(UserContext);
  return <span>{user.name}</span>;
}
```

In our project, `QuizProvider` wraps the entire app, and any component (no matter how deep) can call `useQuiz()` to get the state and dispatch. The `VotingWidget` inside the quiz list and the `ScorePanel` at the top both reach into the *same* context — so when one dispatches, the other re-renders with the new value.

**Context + useReducer = a lightweight Redux.** It's the standard React-only way to do global state and exactly what Ch. 10 of the textbook teaches.

---

## 4. File-by-file walkthrough

```
src/
├── app/
│   ├── layout.tsx           # Wraps everything in the global state provider
│   ├── page.tsx             # The home page — renders all 20 question widgets
│   └── globals.css          # All styling
├── components/
│   ├── VotingWidget.tsx     # The reusable widget (one per question)
│   ├── VotingWidget.test.tsx # Component tests
│   ├── VoteOption.tsx       # The reusable option button (used twice per widget)
│   └── ScorePanel.tsx       # Reads global state, shows progress + score
├── data/
│   └── questions.ts         # The 20 questions and their answers
└── state/
    ├── quizReducer.ts       # Pure reducer + selectors (no React)
    ├── quizReducer.test.ts  # Reducer unit tests
    └── QuizContext.tsx      # The Provider — Context + useReducer + localStorage
```

### `src/data/questions.ts`

A plain TypeScript array. Each entry has an `id`, a `prompt`, two `options`, the `correctIndex` (0 or 1), and an `explanation` shown after the user votes.

The `id` is important. We use **string ids** as the key for tracking votes (rather than array index) so if questions ever get reordered, votes stay attached to the right question.

The `Question` type is exported and used by the components, so the type system enforces the shape.

### `src/state/quizReducer.ts`

Three things live here, none of them touch React:

1. **The state shape**:
   ```ts
   type QuizState = {
     votes: Record<string, 0 | 1>;     // questionId → which option they chose
     revealed: Record<string, boolean>; // questionId → is the answer shown?
   };
   ```

2. **The reducer itself** — a `switch` over four action types:
   - `VOTE` — record vote AND auto-reveal the answer (one transition, never an in-between state)
   - `REVEAL` — reveal without voting (reserved for a future "show answer" feature)
   - `RESET` — back to empty state
   - `HYDRATE` — replace state from a saved snapshot (used to restore from localStorage on load)

3. **Selectors** — `getScore` and `getAnsweredCount`. These are pure functions that compute values *from* state instead of *storing* them. Storing computed values in state is a classic source of bugs because the source can change without the copy updating. Selectors stay automatically in sync.

**Why this file has no React:** because pure logic is easier to reason about and trivially easier to test. The reducer tests don't need a DOM, don't need React, don't need Jest's React setup — they just call functions and check return values.

### `src/state/QuizContext.tsx`

This is where React enters. Three responsibilities:

1. **Create the context** — `createContext<QuizContextValue | null>(null)`. The default of `null` is intentional: it lets us throw a clear error if someone tries to use the context outside the provider.

2. **Provide global state** — `QuizProvider` calls `useReducer(quizReducer, initialQuizState)` and shares the result through `<QuizContext.Provider>`.

3. **Persist to localStorage** — two `useEffect` hooks:
   - **Hydrate on mount**: when the app first loads, read from `localStorage`, parse it, dispatch `HYDRATE` to load it into state. Empty dependency array `[]` means this runs exactly once.
   - **Save on every change**: every time `state` updates, serialize it back to localStorage. Dependency array `[state]` means this fires after every dispatch.

The custom hook `useQuiz()` is a small but important detail. Instead of consumers writing `useContext(QuizContext)` everywhere (which could return null), they call `useQuiz()` which throws a helpful error if misused. This catches mistakes at the source.

**Why two `useEffect`s and not one:** they have different triggers. Hydration runs once at startup. Persistence runs every time state changes. Combining them would either over-save or under-restore.

**Why `try/catch` around localStorage:** the API can fail (corrupted JSON, storage disabled, quota exceeded). We never want that to crash the app, so we silently ignore failures and continue with default state.

### `src/components/VoteOption.tsx`

The reusable option button. Receives:

- `label` — the option's text
- `letter` — "A" or "B" for the badge
- `onClick`, `disabled` — standard button props
- `selected` — has the user picked this one?
- `isCorrect` — `true`/`false` after reveal, `null` before

It computes a CSS class based on those props and renders a styled button. **It has no state of its own.** It's a "presentational" component — pure function of its props. The cleanest, most reusable kind.

The order of the className logic matters: a correct option always shows green, even if the user picked the other one. That way a wrong-voter can see what they should have picked.

### `src/components/VotingWidget.tsx`

The main reusable component. For one question, it:

1. Reads global state via `useQuiz()` to find out if this question's been voted on.
2. Renders the question prompt and badge ("Correct" / "Incorrect" if revealed).
3. Maps over the two options and renders a `<VoteOption>` for each.
4. Renders the explanation if the question is revealed.
5. On click, dispatches a `VOTE` action. The reducer updates global state, React re-renders.

The widget is kept small because it offloads three responsibilities:

- **Visual rendering of one option** → `VoteOption`
- **State storage** → `QuizContext` / `quizReducer`
- **Score calculation** → `ScorePanel`

All it does is glue them together for one question. That's what makes it reusable — it has no opinion about *which* question it's rendering.

### `src/components/ScorePanel.tsx`

The other consumer of global state. It reads (never writes... except for the Reset button). It shows:

- "Answered: 3 / 20"
- "Correct: 2 (66%)"
- A progress bar
- A reset button (only after at least one vote, with a confirm prompt)

Critically, **`ScorePanel` knows nothing about `VotingWidget`**. They never reference each other. They both just talk to the same context. That's the win of global state — components stay decoupled.

When you vote in widget #5, `ScorePanel` re-renders not because widget #5 told it to, but because both components subscribe to the same context, and React re-renders all subscribers when the context value changes.

### `src/app/layout.tsx`

The Next.js root layout. Wraps the entire app in `<QuizProvider>` so every page (and every component on every page) can access the quiz state.

The `metadata` export is a Next.js feature — sets the page `<title>` and meta description without writing HTML.

### `src/app/page.tsx`

The home page. Three lines of meaningful logic:

```tsx
{questions.map((q, i) => (
  <VotingWidget key={q.id} question={q} index={i} />
))}
```

That `.map` over `questions` is what creates 20 widget instances from one component definition. The `key={q.id}` is a React requirement for lists — it lets React efficiently update the right item when state changes.

### `src/app/globals.css`

CSS variables (custom properties) at the top set the palette in one place. The rest of the file styles each component class. Mobile-friendly via a `@media (max-width: 600px)` block.

### `jest.config.js` & `jest.setup.ts`

`jest.config.js` uses `next/jest` — Next.js's built-in Jest preset that handles SWC compilation, CSS mocking, and `@/`-alias resolution automatically. Without it you'd need a babel config and a CSS mock.

`jest.setup.ts` does just one thing: imports `@testing-library/jest-dom` so test assertions like `.toBeInTheDocument()` work.

---

## 5. How a single vote flows through the app

Walk through what happens when you click "Option B" on Question 5. This is the clearest way to see how the pieces work together.

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User clicks the <VoteOption> button labeled B            │
│    in the VotingWidget for Question 5.                      │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. VoteOption's onClick fires the handler passed to it,     │
│    which is VotingWidget's handleVote(1).                   │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. handleVote dispatches an action:                         │
│    { type: "VOTE", questionId: "q5-...", optionIndex: 1 }   │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. quizReducer runs. It returns a NEW state object with     │
│    votes[q5] = 1 and revealed[q5] = true.                   │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. React updates the context value. All components that     │
│    called useQuiz() are queued for re-render.               │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. VotingWidget #5 re-renders:                              │
│    - hasVoted is now true → both options become disabled    │
│    - revealed is true → "Correct"/"Incorrect" badge appears │
│    - The explanation block now renders                      │
│    - The correct option turns green, wrong one (if picked)  │
│      turns red                                              │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. ScorePanel re-renders too (same context):                │
│    - answered count goes from 4 to 5                        │
│    - score updates (if your vote matched correctIndex)      │
│    - progress bar grows                                     │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│ 8. The persistence useEffect in QuizProvider fires (state   │
│    changed). It writes the new state to localStorage.       │
│    Refresh the page now and your vote will still be there.  │
└─────────────────────────────────────────────────────────────┘
```

The other 19 widgets — they technically also re-render when context changes, but their props haven't changed and their slice of state (`votes[q.id]`) returns the same value, so the DOM updates are essentially zero. React is fast at this.

---

## 6. Why we chose each approach (and what we rejected)

### Why Context + useReducer instead of Redux or Zustand?

- **Redux Toolkit** would mean adding a 50KB dependency, configuring a store, writing slices, and using `Provider` + selectors. Total overkill for an app with 4 actions.
- **Zustand** is lightweight but adds an external dependency for a problem React already solves natively.
- **Context + useReducer** is built into React, exactly what Ch. 10 teaches, and matches the scale of the app perfectly.

### Why useReducer instead of useState?

`useState` would have been fine for a single field. We have **two related state slices** (votes and revealed) that always update together, plus four distinct actions (vote, reveal, reset, hydrate). A reducer:

- Keeps all transitions in one place, easy to read top-to-bottom.
- Makes every change describable as "what happened" rather than "set this field".
- Is trivially testable as a pure function.

### Why a separate `quizReducer.ts` from `QuizContext.tsx`?

So the reducer can be unit tested without React. Importing React into reducer tests would force us to set up a renderer. Keeping logic pure means tests are 10× simpler and 100× faster.

### Why localStorage instead of just resetting on refresh?

You explicitly asked for persistence, but it's also a meaningful UX upgrade. Refreshing without losing progress feels like a real app. The `HYDRATE` action is the bridge between persisted data and runtime state.

### Why `id`-based vote tracking instead of array indices?

If we used `votes[5]` (array index), reordering or filtering questions would shuffle votes around. With `votes["q5-temperature"]`, votes stay attached to the question even if the array changes.

### Why `data-testid` attributes on widgets?

So tests can find specific widgets reliably without depending on text content (which might change). It's a common React Testing Library pattern.

---

## 7. Testing strategy

There are two test files for two different testing styles — **unit tests** for pure logic and **integration-style component tests** for user behaviour.

### `quizReducer.test.ts` — unit tests

These test the reducer as a black box. Pass it state + an action, check the output:

```ts
it("VOTE records the vote and auto-reveals the answer", () => {
  const next = quizReducer(initialQuizState, {
    type: "VOTE", questionId: "a", optionIndex: 1,
  });
  expect(next.votes).toEqual({ a: 1 });
  expect(next.revealed).toEqual({ a: true });
});
```

These run instantly because there's no DOM, no React, no rendering. We have 9 of these covering every action type, the selectors, and unknown actions (defensive default case).

### `VotingWidget.test.tsx` — component tests

These render the widget with React Testing Library and simulate real user interactions:

```ts
it("reveals explanation and marks correct/incorrect after voting", async () => {
  const user = userEvent.setup();
  renderWidget();
  await user.click(screen.getByRole("button", { name: /Right answer/i }));
  expect(screen.getByText(/Because reasons/i)).toBeInTheDocument();
  expect(screen.getByText(/Correct/i)).toBeInTheDocument();
});
```

The philosophy here is **test what the user sees**, not implementation details. We don't check "did `setState` get called" — we check "did the explanation appear after the click". This means the tests don't break when we refactor internals.

We have 5 of these covering: render correctness, no-explanation-before-vote, correct-vote feedback, wrong-vote feedback, and the post-vote disabled state.

### Why we mock localStorage

We don't, actually — JSDOM (the browser simulator Jest uses) provides a real `localStorage` implementation. We do clear it between tests with `beforeEach(() => window.localStorage.clear())` so persisted state from one test doesn't leak into the next.

### Running them

```bash
npm test           # one-shot run
npm run test:watch # re-runs on file save (useful while developing)
```

---

## 8. If you wanted to extend this

A few directions that would be educational, ranked roughly easiest → hardest:

1. **Add a "Show me the answer" button** that dispatches `REVEAL` without voting. The action already exists in the reducer — you'd just wire up a UI affordance.

2. **Sort or filter questions by category.** Add a `category` field to each question, group them in `page.tsx`. The widget itself wouldn't change at all — that's reusability paying off.

3. **Add a per-category score breakdown** in `ScorePanel`. New selector in `quizReducer.ts` that returns score grouped by category. No component logic changes, just consume the new selector.

4. **Add a "completed" celebration** when all 20 are answered. Wrap the whole quiz list in a check; show confetti or a summary card when `answered === total`.

5. **Replace localStorage with Firebase.** Swap the two `useEffect` hooks in `QuizContext` for Firebase calls. The reducer doesn't change at all — that's the power of keeping persistence at the boundary.

6. **Server-side rendering with persistence.** Currently the quiz is purely client-side. Moving state to a database with user accounts would mean introducing Next.js server components and API routes — a much bigger rework, but a great learning project.

---

## Quick reference — all the React concepts used, in one place

| Concept | Where to find it | What it does |
|---|---|---|
| Function component | every `.tsx` file | A function returning JSX = a component |
| Props | `<VotingWidget question={q} index={i} />` | Inputs to a component |
| `useState` | not used directly | Single-value local state (we use useReducer instead) |
| `useReducer` | `QuizContext.tsx` | Multi-action state with a reducer function |
| `useEffect` | `QuizContext.tsx` | Run side effects after render (hydrate + persist) |
| `useContext` | `QuizContext.tsx` (in `useQuiz`) | Read a context value |
| `createContext` | `QuizContext.tsx` | Define a context |
| Custom hooks | `useQuiz()` in `QuizContext.tsx` | Wrap context access in a friendlier API |
| Conditional rendering | `{revealed && <div>...</div>}` | Show JSX only when a condition is true |
| List rendering | `questions.map(q => <VotingWidget ... />)` | Render an array as JSX |
| Keys in lists | `key={q.id}` | Help React track list item identity |
| Pure functions | `quizReducer`, `getScore`, `getAnsweredCount` | Same input → same output, no side effects |
| Discriminated unions | `QuizAction` type | One TypeScript type with multiple variants |
| Testing | `*.test.ts(x)` | Verify code works without manual clicking |

---

That's the whole project. If anything's still fuzzy, search the relevant file — every meaningful block has a "why" comment that maps back to the concepts above.
