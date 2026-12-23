import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, BY_CATEGORY, questionPool } from './questions';
import {
  countSeen,
  finishTime,
  formatDuration,
  orderedOptions,
  pickQuestions,
  questionScore,
  scoreSession,
  scoreTopics,
} from './exam';
import { CATEGORY_ORDER, SKD, TOPIC_GROUPS, scaledDurationSec } from './config';
import { figureKey } from './figure';
import type { Question, Session } from '../types';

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
      expect(questionPool(cat).length, cat).toBeGreaterThanOrEqual(SKD.composition[cat]);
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

  it('kelima gambar pada soal figural terlihat berbeda dan tidak keluar kanvas', () => {
    const figural = ALL_QUESTIONS.filter((q) => q.options.some((o) => o.figure));
    expect(figural.length).toBeGreaterThan(0);
    for (const q of figural) {
      const keys = q.options.map((o) => figureKey(o.figure ?? []));
      expect(new Set(keys).size, q.id).toBe(5);
      for (const fig of [...q.options.map((o) => o.figure ?? []), ...(q.figural?.cells ?? [])]) {
        const coords = (figureKey(fig).match(/-?\d+,-?\d+/g) ?? []).flatMap((p) => p.split(',').map(Number));
        expect(Math.min(...coords), q.id).toBeGreaterThanOrEqual(3);
        expect(Math.max(...coords), q.id).toBeLessThanOrEqual(97);
      }
    }
  });

  it('gambar yang diputar tetapi terlihat sama dianggap sama', () => {
    const square = { kind: 'poligon', name: 'persegi', x: 50, y: 50, r: 30 } as const;
    const arrow = { ...square, name: 'panah' } as const;
    expect(figureKey([{ ...square, rot: 90 }])).toBe(figureKey([square]));
    expect(figureKey([{ ...arrow, rot: 90 }])).not.toBe(figureKey([arrow]));
  });

  it('pembahasan tidak menyebut huruf pilihan, karena urutan pilihan diacak', () => {
    const letterRef = /\b(pilihan|opsi|jawaban)\s+[A-E]\b|\([A-E](,\s*[A-E])*\)/i;
    for (const q of ALL_QUESTIONS) expect(q.explanation, q.id).not.toMatch(letterRef);
  });
});

describe('porsi materi', () => {
  const perGroup = (questions: Question[], cat: Question['category']) =>
    TOPIC_GROUPS[cat].map((g) => questions.filter((q) => g.topics.includes(q.topic)).length);

  it('setiap topik masuk tepat satu kelompok, dan jumlahnya sesuai komposisi SKD', () => {
    for (const q of ALL_QUESTIONS) {
      const homes = TOPIC_GROUPS[q.category].flatMap((g) => [...g.topics, ...(g.extraTopics ?? [])]).filter((t) => t === q.topic);
      expect(homes, `${q.id} ${q.topic}`).toHaveLength(1);
    }
    for (const cat of CATEGORY_ORDER) {
      expect(TOPIC_GROUPS[cat].reduce((sum, g) => sum + g.count, 0), cat).toBe(SKD.composition[cat]);
    }
  });

  it('isi bank tiap kelompok cukup untuk dua simulasi', () => {
    for (const cat of CATEGORY_ORDER) {
      const inBank = perGroup(BY_CATEGORY[cat], cat);
      TOPIC_GROUPS[cat].forEach((g, i) => expect(inBank[i], g.name).toBeGreaterThanOrEqual(g.count * 2));
    }
  });

  it('soal di luar kisi-kisi hanya ikut bila diminta', () => {
    const extra = ['Sinonim', 'Antonim', 'Analogi', 'Pengelompokan Kata', 'Figural Ketidaksamaan'];
    const count = (qs: Question[]) => qs.filter((q) => extra.includes(q.topic)).length;
    expect(count(questionPool('TIU'))).toBe(0);
    expect(count(questionPool('TIU', true))).toBe(25);
    const all = questionPool('TIU', true);
    expect(new Set(pickQuestions(all, all.length, new Map())).size).toBe(all.length);
  });

  it('matriks berisi delapan gambar', () => {
    const matrices = ALL_QUESTIONS.filter((q) => q.figural?.layout === 'matriks');
    expect(matrices.length).toBeGreaterThan(0);
    for (const q of matrices) expect(q.figural?.cells, q.id).toHaveLength(8);
  });

  it('porsi tetap di setiap simulasi, seberapa pun banyak riwayatnya', () => {
    for (const cat of CATEGORY_ORDER) {
      const history: Session[] = [];
      for (let i = 0; i < 40; i++) {
        const picked = pickQuestions(questionPool(cat), SKD.composition[cat], countSeen(history));
        expect(new Set(picked).size, cat).toBe(SKD.composition[cat]);
        perGroup(picked, cat).forEach((n, g) => {
          const { count, name } = TOPIC_GROUPS[cat][g];
          expect(n, name).toBeGreaterThanOrEqual(Math.floor(count));
          expect(n, name).toBeLessThanOrEqual(Math.ceil(count));
        });
        history.push(makeSession(picked.map((q) => q.id), {}));
      }
    }
  });

  it('latihan pendek memakai perbandingan yang sama, dan "Semua" mengambil seluruh bank', () => {
    expect(perGroup(pickQuestions(questionPool('TIU'), 5, new Map()), 'TIU')).toEqual([2, 2, 1]);
    expect(perGroup(pickQuestions(questionPool('TIU'), 10, new Map()), 'TIU')).toEqual([4, 4, 2]);
    for (const cat of CATEGORY_ORDER) {
      for (const n of [5, 10, 20]) expect(pickQuestions(questionPool(cat), n, new Map()), cat).toHaveLength(n);
      const all = questionPool(cat);
      expect(new Set(pickQuestions(all, all.length, new Map())).size, cat).toBe(all.length);
    }
  });

  it('kelompok kecil tetap muncul di latihan 5 soal', () => {
    const totals = TOPIC_GROUPS.TWK.map(() => 0);
    for (let i = 0; i < 400; i++) {
      perGroup(pickQuestions(BY_CATEGORY.TWK, 5, new Map()), 'TWK').forEach((n, g) => (totals[g] += n));
    }
    for (const n of totals) expect(n).toBeGreaterThan(0);
  });
});

describe('penyusunan soal', () => {
  // Sengaja kurang dari 2 × 35, supaya sesi kedua harus mencampur soal baru dan soal lama.
  const pool = questionPool('TIU').slice(0, 50);

  it('mendahulukan soal yang belum pernah muncul', () => {
    const first = pickQuestions(pool, 35, new Map());
    const seen = countSeen([makeSession(first.map((q) => q.id), {})]);
    const second = pickQuestions(pool, 35, seen).map((q) => q.id);
    const unseen = pool.filter((q) => !seen.has(q.id));
    expect(unseen).toHaveLength(pool.length - 35);
    for (const q of unseen) expect(second).toContain(q.id);
    expect(new Set(second).size).toBe(35);
  });

  it('dua simulasi berturut-turut tidak mengulang satu soal pun', () => {
    for (const cat of CATEGORY_ORDER) {
      const want = SKD.composition[cat];
      // Diulang karena pembagian kursi sisa mengandung unsur acak.
      for (let i = 0; i < 30; i++) {
        const first = pickQuestions(questionPool(cat), want, new Map()).map((q) => q.id);
        const second = pickQuestions(questionPool(cat), want, countSeen([makeSession(first, {})])).map((q) => q.id);
        expect(second.filter((id) => first.includes(id)), cat).toEqual([]);
        expect(second, cat).toHaveLength(want);
      }
    }
  });

  it('urutan pilihan mengikuti sesi; sesi lama memakai urutan asli', () => {
    const q = pool[0];
    expect(orderedOptions(q, ['C', 'A', 'E', 'B', 'D']).map((o) => o.key)).toEqual(['C', 'A', 'E', 'B', 'D']);
    expect(orderedOptions(q)).toEqual(q.options);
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

  it('waktu pengerjaan tidak melebihi batas walau sesi baru dibuka lagi besoknya', () => {
    const s = { ...makeSession([twk.id], {}), finishedAt: 86_400_000 };
    expect(finishTime(s, 86_400_000)).toBe(600_000);
    expect(scoreSession(s).durationUsedSec).toBe(600);
    const noLimit = { ...s, config: { ...s.config, durationSec: null } };
    expect(finishTime(noLimit, 86_400_000)).toBe(86_400_000);
  });

  it('nilai per topik dijumlahkan benar dan diurutkan dari yang terlemah', () => {
    const qs = [...BY_CATEGORY.TWK, ...BY_CATEGORY.TKP];
    const silogisme = BY_CATEGORY.TIU.filter((q) => q.topic === 'Silogisme');
    const ids = [...qs, ...silogisme].map((q) => q.id);
    const s = makeSession(ids, { [silogisme[0].id]: silogisme[0].answer, [silogisme[1].id]: silogisme[1].answer });
    const topics = scoreTopics(s);
    expect(topics.find((t) => t.topic === 'Silogisme')).toMatchObject({ total: silogisme.length, correct: 2, score: 10 });
    expect(topics.at(-1)?.topic).toBe('Silogisme');
    expect(topics.reduce((n, t) => n + t.total, 0)).toBe(ids.length);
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
