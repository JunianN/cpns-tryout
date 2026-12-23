import type {
  CategoryResult,
  Option,
  OptionKey,
  Question,
  Session,
  SessionConfig,
  SessionResult,
  TopicResult,
} from '../types';
import { CATEGORY_ORDER, SKD, TOPIC_GROUPS } from './config';
import { getQuestion, questionPool } from './questions';
import { deleteSession, getActiveSession, getFinishedSessions, saveSession, setActiveSessionId } from './storage';

export const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];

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

/** Berapa kali tiap soal sudah muncul di sesi-sesi yang diberikan. */
export function countSeen(sessions: Session[]): Map<string, number> {
  const seen = new Map<string, number>();
  for (const s of sessions) for (const id of s.questionIds) seen.set(id, (seen.get(id) ?? 0) + 1);
  return seen;
}

/**
 * Mengambil `want` soal satu kategori dengan porsi tetap per kelompok materi (lihat TOPIC_GROUPS).
 * Di dalam tiap kelompok, soal dipilih acak dengan mendahulukan yang paling jarang muncul.
 */
export function pickQuestions(pool: Question[], want: number, seen: Map<string, number>): Question[] {
  const timesSeen = (q: Question) => seen.get(q.id) ?? 0;
  const leastSeen = shuffle(pool).sort((a, b) => timesSeen(a) - timesSeen(b));
  const groups = (pool.length ? TOPIC_GROUPS[pool[0].category] : [])
    .map(({ count, topics, extraTopics = [] }) => ({
      count,
      items: leastSeen.filter((q) => topics.includes(q.topic) || extraTopics.includes(q.topic)),
    }))
    .filter((g) => g.items.length > 0);
  const totalCount = groups.reduce((sum, g) => sum + g.count, 0);

  const shares = groups.map(({ count, items }) => {
    const quota = (want * count) / totalCount;
    const taken = Math.min(Math.floor(quota), items.length);
    // Pecahan jatah menjadi peluang mendapat kursi sisa, agar kelompok kecil tetap kebagian di latihan pendek.
    const fraction = quota % 1;
    return { items, taken, fraction, luck: Math.random() ** (1 / (fraction || 1)) };
  });

  let left = Math.min(want, leastSeen.length) - shares.reduce((sum, s) => sum + s.taken, 0);
  while (left > 0) {
    const open = shares
      .filter((s) => s.taken < s.items.length)
      .sort(
        (a, b) =>
          Number(b.fraction > 0) - Number(a.fraction > 0) ||
          timesSeen(a.items[a.taken]) - timesSeen(b.items[b.taken]) ||
          b.luck - a.luck,
      )
      .slice(0, left);
    if (open.length === 0) break;
    for (const s of open) s.taken++;
    left -= open.length;
  }

  // Diacak lagi agar kelompok materi dan soal yang jarang muncul tidak mengumpul.
  return shuffle(shares.flatMap((s) => s.items.slice(0, s.taken)));
}

/** Pilihan jawaban sesuai urutan tampil di sesi ini. Huruf A–E di layar mengikuti posisinya. */
export function orderedOptions(q: Question, order?: OptionKey[]): Option[] {
  if (!order) return q.options;
  const options = order.map((key) => q.options.find((o) => o.key === key)).filter((o): o is Option => !!o);
  return options.length === q.options.length ? options : q.options;
}

/** Membuat sesi baru, menyimpannya, dan menjadikannya sesi aktif. Sesi aktif lama dibuang. */
export function startSession(config: SessionConfig): Session {
  const previous = getActiveSession();
  if (previous) deleteSession(previous.id);

  // Urutan seperti CAT: dikelompokkan TWK → TIU → TKP, soal diacak di dalam kelompoknya.
  const seen = countSeen(getFinishedSessions());
  const includeExtra = config.mode === 'latihan' && config.includeExtra;
  const questions = CATEGORY_ORDER.flatMap((cat) =>
    pickQuestions(questionPool(cat, includeExtra), config.counts[cat] ?? 0, seen),
  );

  const session: Session = {
    id: newId(),
    config,
    questionIds: questions.map((q) => q.id),
    optionOrder: Object.fromEntries(questions.map((q) => [q.id, shuffle(q.options.map((o) => o.key))])),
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

/** Waktu selesai sesi: tidak pernah melewati batas waktu, walau halaman baru dibuka lagi jauh setelahnya. */
export function finishTime(session: Session, now: number): number {
  const { durationSec } = session.config;
  return durationSec === null ? now : Math.min(now, session.startedAt + durationSec * 1000);
}

/** Nilai per topik, dari yang persentasenya paling rendah. */
export function scoreTopics(session: Session): TopicResult[] {
  const topics = new Map<string, TopicResult>();
  for (const id of session.questionIds) {
    const q = getQuestion(id);
    if (!q) continue;
    const key = `${q.category}|${q.topic}`;
    const t = topics.get(key) ?? { category: q.category, topic: q.topic, total: 0, correct: 0, score: 0, maxScore: 0 };
    t.total += 1;
    t.correct += isCorrect(q, session.answers[id]) ? 1 : 0;
    t.score += questionScore(q, session.answers[id]);
    t.maxScore += SKD.pointsPerQuestion;
    topics.set(key, t);
  }
  return [...topics.values()].sort((a, b) => a.score / a.maxScore - b.score / b.maxScore || b.total - a.total);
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

  const end = finishTime(session, session.finishedAt ?? Date.now());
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
