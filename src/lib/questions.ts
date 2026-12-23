import type { Category, Question } from '../types';
import { twk } from '../data/questions/twk';
import { tiu } from '../data/questions/tiu';
import { tiuFigural } from '../data/questions/tiu-figural';
import { tkp } from '../data/questions/tkp';
import { TOPIC_GROUPS } from './config';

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

/** Soal yang boleh dipakai sesi baru. Tanpa `includeExtra`, soal di luar kisi-kisi terbaru tidak ikut. */
export function questionPool(category: Category, includeExtra = false): Question[] {
  if (includeExtra) return BY_CATEGORY[category];
  const extra = TOPIC_GROUPS[category].flatMap((g) => g.extraTopics ?? []);
  return BY_CATEGORY[category].filter((q) => !extra.includes(q.topic));
}

export function getQuestion(id: string): Question | undefined {
  return QUESTION_MAP[id];
}
