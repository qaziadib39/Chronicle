// Missed questions come back (v0.11): a small Leitner ladder, as in the vault note "Spaced Repetition".
// A multiple-choice question answered wrong on the first try goes on the review list. It is due
// again after 1 day; each right answer moves it on (3 days, then 7), and after the last step it
// leaves the list. A wrong answer sends it back to the start. Real calendar days, because students
// come back between lessons, not after a number of game days.

/** Days until a question is due again at each step. */
export const REVIEW_DAYS = [1, 3, 7];

/** At most this many questions in one review round, so review stays short. */
export const REVIEW_ROUND = 5;

export const DAY_MS = 24 * 60 * 60 * 1000;
