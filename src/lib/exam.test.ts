import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, BY_CATEGORY } from './questions';
import { formatDuration, questionScore, scoreSession } from './exam';
import { SKD, scaledDurationSec } from './config';
import type { Session } from '../types';

function makeSession(questionIds: string[], answers: Session['answers']): Session {
  return {
    id: 'test',
    config: { mode: 'simulasi', title: 'Test', counts: {}, durationSec: 600, studyMode: false },
    questionIds,
    answers,
    flagged: [],
    current: 0,
    startedAt: 0,
    finishedAt: 120_000,
  };
}

describe('bank soal', () => {
  it('setiap id unik', () => {
    const ids = ALL_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('jumlah soal tiap kategori minimal memenuhi komposisi SKD', () => {
    for (const cat of ['TWK', 'TIU', 'TKP'] as const) {
      expect(BY_CATEGORY[cat].length, cat).toBeGreaterThanOrEqual(SKD.composition[cat]);
      expect(BY_CATEGORY[cat].every((q) => q.category === cat), cat).toBe(true);
    }
  });

  it('TWK/TIU punya kunci yang valid, TKP punya bobot 1–5 yang lengkap', () => {
    for (const q of ALL_QUESTIONS) {
      expect(q.options).toHaveLength(5);
      if (q.category === 'TKP') {
        const scores = q.options.map((o) => o.score).sort();
        expect(scores, q.id).toEqual([1, 2, 3, 4, 5]);
      } else {
        expect(q.options.some((o) => o.key === q.answer), q.id).toBe(true);
      }
    }
  });
});

describe('penilaian', () => {
  const twk = BY_CATEGORY.TWK[0];
  const tkp = BY_CATEGORY.TKP[0];

  it('TWK benar = 5, salah/kosong = 0', () => {
    const wrong = twk.options.find((o) => o.key !== twk.answer)!.key;
    expect(questionScore(twk, twk.answer)).toBe(5);
    expect(questionScore(twk, wrong)).toBe(0);
    expect(questionScore(twk, undefined)).toBe(0);
  });

  it('TKP mengikuti bobot opsi', () => {
    for (const o of tkp.options) expect(questionScore(tkp, o.key)).toBe(o.score);
  });

  it('passing grade diskalakan bila jumlah soal tidak standar', () => {
    const s = makeSession([twk.id], { [twk.id]: twk.answer });
    const r = scoreSession(s);
    const c = r.categories[0];
    expect(c.scaled).toBe(true);
    expect(c.maxScore).toBe(5);
    expect(c.passingGrade).toBe(Math.ceil((SKD.passingGrade.TWK * 5) / 150));
    expect(c.passed).toBe(true);
    expect(r.durationUsedSec).toBe(120);
  });
});

describe('utilitas', () => {
  it('durasi proporsional: 110 soal = 100 menit', () => {
    expect(scaledDurationSec(110)).toBe(100 * 60);
  });

  it('format waktu', () => {
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(6000)).toBe('1:40:00');
  });
});
