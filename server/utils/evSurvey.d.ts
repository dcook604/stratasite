export type Answers = Record<string, string | string[] | undefined>;
export interface Question {
  id: string;
  type: 'one' | 'many' | 'text';
  label: string;
  required?: boolean;
  multiline?: boolean;
  maxLength?: number;
  exclusive?: string;
  options?: string[] | ((answers: Answers) => string[]);
  showIf?: (answers: Answers) => boolean;
}
export const EV_SURVEY_SECTIONS: { title: string; intro?: string; questions: Question[] }[];
export const EV_SURVEY_QUESTIONS: Question[];
export function isVisible(question: Question, answers: Answers): boolean;
export function optionsFor(question: Question, answers: Answers): string[];
export function cleanAnswers(input: unknown): { answers?: Answers; error?: string; field?: string };
