import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VotingWidget } from "./VotingWidget";
import { QuizProvider } from "@/state/QuizContext";
import type { Question } from "@/data/questions";

const sampleQuestion: Question = {
  id: "test-q",
  prompt: "Test prompt about LLMs?",
  options: ["Wrong answer", "Right answer"],
  correctIndex: 1,
  explanation: "Because reasons.",
};

// Helper to render with the provider
function renderWidget(question: Question = sampleQuestion) {
  return render(
    <QuizProvider>
      <VotingWidget question={question} index={0} />
    </QuizProvider>,
  );
}

describe("<VotingWidget />", () => {
  // Reset persistence between tests so state doesn't leak
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders the prompt and both options", () => {
    renderWidget();
    expect(screen.getByText(/Test prompt about LLMs/i)).toBeInTheDocument();
    expect(screen.getByText("Wrong answer")).toBeInTheDocument();
    expect(screen.getByText("Right answer")).toBeInTheDocument();
  });

  it("does not show the explanation before voting", () => {
    renderWidget();
    expect(screen.queryByText(/Because reasons/i)).not.toBeInTheDocument();
  });

  it("reveals explanation and marks correct/incorrect after voting", async () => {
    const user = userEvent.setup();
    renderWidget();

    await user.click(screen.getByRole("button", { name: /Right answer/i }));

    expect(screen.getByText(/Because reasons/i)).toBeInTheDocument();
    expect(screen.getByText(/Correct/i)).toBeInTheDocument();
  });

  it("shows Incorrect badge when the wrong option is selected", async () => {
    const user = userEvent.setup();
    renderWidget();

    await user.click(screen.getByRole("button", { name: /Wrong answer/i }));

    expect(screen.getByText(/Incorrect/i)).toBeInTheDocument();
  });

  it("disables both options once a vote is cast", async () => {
    const user = userEvent.setup();
    renderWidget();

    await user.click(screen.getByRole("button", { name: /Right answer/i }));

    const optionButtons = screen
      .getAllByRole("button")
      .filter((b) => /answer/i.test(b.textContent ?? ""));
    optionButtons.forEach((btn) => expect(btn).toBeDisabled());
  });
});
