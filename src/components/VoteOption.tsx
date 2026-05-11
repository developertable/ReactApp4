"use client";

// VoteOption — a single voting option button.
// Reused twice per question (option A and option B) and could be reused
// in any future widget that needs a styled selectable button.

type Props = {
  label: string;
  letter: string; // "A" or "B" displayed in the round badge
  onClick: () => void;
  disabled: boolean; // true once the user has voted (locks the option in)
  selected: boolean; // true if this is the option the user picked
  isCorrect: boolean | null; // null until the answer is revealed
};

export function VoteOption({
  label,
  letter,
  onClick,
  disabled,
  selected,
  isCorrect,
}: Props) {
  // Decide which visual state class to apply based on reveal + selection state.
  // Order matters: a correct option should always show green, even if it
  // wasn't the user's pick, so they can see what the right answer was.
  let stateClass = "vote-option";
  if (isCorrect === true) stateClass += " correct";
  else if (selected && isCorrect === false) stateClass += " incorrect";
  else if (selected) stateClass += " selected";

  return (
    <button
      type="button"
      className={stateClass}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected} // accessibility: announce selected state to screen readers
    >
      <span className="letter">{letter}</span>
      <span className="text">{label}</span>
    </button>
  );
}
