// The shape of a question-bank set and the short helper the set files use to write questions.
import type { McQuestion } from '../types';

export interface QuestionSet {
  id: string; title: string;
  /** AP unit 1-4 (the course units this game covers). */
  unit: 1 | 2 | 3 | 4;
  /** The place whose challenge can draw this set; none = practice only. */
  place?: 'crossroads' | 'port' | 'bazaar';
  sourceIds: string[];
  questions: McQuestion[];
}

export const Q = (level: 1 | 2 | 3, prompt: string, options: string[], correct: number, feedback: string[], absurd?: number): McQuestion =>
  ({ level, prompt, options, correct, feedback, ...(absurd === undefined ? {} : { absurd }) });
