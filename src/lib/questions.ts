import type { Category, Question } from '../types';
import { twk } from '../data/questions/twk';
import { tiu } from '../data/questions/tiu';
import { tkp } from '../data/questions/tkp';

export const ALL_QUESTIONS: Question[] = [...twk, ...tiu, ...tkp];

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q]),
);

export const BY_CATEGORY: Record<Category, Question[]> = {
  TWK: twk,
  TIU: tiu,
  TKP: tkp,
};

export function getQuestion(id: string): Question | undefined {
  return QUESTION_MAP[id];
}
