import type { CategoryResult, OptionKey, Question, Session, SessionConfig, SessionResult } from '../types';
import { CATEGORY_ORDER, SKD } from './config';
import { BY_CATEGORY, getQuestion } from './questions';
import { deleteSession, getActiveSession, saveSession, setActiveSessionId } from './storage';

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Membuat sesi baru, menyimpannya, dan menjadikannya sesi aktif. Sesi aktif lama dibuang. */
export function startSession(config: SessionConfig): Session {
  const previous = getActiveSession();
  if (previous) deleteSession(previous.id);

  // Urutan seperti CAT: dikelompokkan TWK → TIU → TKP, soal diacak di dalam kelompoknya.
  const questionIds = CATEGORY_ORDER.flatMap((cat) => {
    const want = config.counts[cat] ?? 0;
    return shuffle(BY_CATEGORY[cat]).slice(0, want).map((q) => q.id);
  });

  const session: Session = {
    id: newId(),
    config,
    questionIds,
    answers: {},
    flagged: [],
    current: 0,
    startedAt: Date.now(),
  };
  saveSession(session);
  setActiveSessionId(session.id);
  return session;
}

export function questionScore(q: Question, answer: OptionKey | undefined): number {
  if (!answer) return 0;
  if (q.category === 'TKP') return q.options.find((o) => o.key === answer)?.score ?? 0;
  return answer === q.answer ? SKD.pointsPerQuestion : 0;
}

export function isCorrect(q: Question, answer: OptionKey | undefined): boolean {
  if (!answer) return false;
  if (q.category === 'TKP') return questionScore(q, answer) === SKD.pointsPerQuestion;
  return answer === q.answer;
}

export function scoreSession(session: Session): SessionResult {
  const categories: CategoryResult[] = CATEGORY_ORDER.map((category) => {
    const qs = session.questionIds
      .map(getQuestion)
      .filter((q): q is Question => !!q && q.category === category);
    if (qs.length === 0) return null;

    const score = qs.reduce((sum, q) => sum + questionScore(q, session.answers[q.id]), 0);
    const maxScore = qs.length * SKD.pointsPerQuestion;
    const standardMax = SKD.composition[category] * SKD.pointsPerQuestion;
    const scaled = qs.length !== SKD.composition[category];
    // Passing grade diskalakan proporsional bila jumlah soal tidak sama dengan SKD asli.
    const passingGrade = scaled
      ? Math.ceil((SKD.passingGrade[category] * maxScore) / standardMax)
      : SKD.passingGrade[category];

    return {
      category,
      total: qs.length,
      answered: qs.filter((q) => session.answers[q.id]).length,
      correct: qs.filter((q) => isCorrect(q, session.answers[q.id])).length,
      score,
      maxScore,
      passingGrade,
      scaled,
      passed: score >= passingGrade,
    };
  }).filter((c): c is CategoryResult => c !== null);

  const end = session.finishedAt ?? Date.now();
  return {
    totalScore: categories.reduce((s, c) => s + c.score, 0),
    maxScore: categories.reduce((s, c) => s + c.maxScore, 0),
    categories,
    passed: categories.every((c) => c.passed),
    durationUsedSec: Math.round((end - session.startedAt) / 1000),
  };
}

export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export function formatDate(ts: number): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(ts);
}
