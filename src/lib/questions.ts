import type { Category, Question } from '../types';
import { twk } from '../data/questions/twk';
import { tiu } from '../data/questions/tiu';
import { tiuFigural } from '../data/questions/tiu-figural';
import { tkp } from '../data/questions/tkp';

const allTiu: Question[] = [...tiu, ...tiuFigural];

export const ALL_QUESTIONS: Question[] = [...twk, ...allTiu, ...tkp];

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);

export const BY_CATEGORY: Record<Category, Question[]> = {
  TWK: twk,
  TIU: allTiu,
  TKP: tkp,
};

export function getQuestion(id: string): Question | undefined {
  return QUESTION_MAP[id];
}
