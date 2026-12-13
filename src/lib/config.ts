import type { Category } from '../types';

/**
 * Aturan SKD CAT BKN yang dipakai sejak seleksi CPNS 2021.
 * Cek ulang setiap ada PermenPANRB baru — nilai ambang batas bisa berubah.
 */
export const SKD = {
  durationMin: 100,
  composition: { TWK: 30, TIU: 35, TKP: 45 } as Record<Category, number>,
  passingGrade: { TWK: 65, TIU: 80, TKP: 166 } as Record<Category, number>,
  /** Nilai per soal benar untuk TWK & TIU; nilai maksimal per soal TKP. */
  pointsPerQuestion: 5,
};

export const CATEGORY_ORDER: Category[] = ['TWK', 'TIU', 'TKP'];

export const CATEGORY_INFO: Record<
  Category,
  { name: string; short: string; desc: string; badge: string; bar: string; accent: string }
> = {
  TWK: {
    name: 'Tes Wawasan Kebangsaan',
    short: 'TWK',
    desc: 'Nasionalisme, integritas, bela negara, pilar negara, dan bahasa negara.',
    badge: 'bg-rose-100 text-rose-700',
    bar: 'bg-rose-500',
    accent: 'border-rose-200',
  },
  TIU: {
    name: 'Tes Intelegensia Umum',
    short: 'TIU',
    desc: 'Kemampuan verbal, numerik, dan logika (analitis maupun figural).',
    badge: 'bg-sky-100 text-sky-700',
    bar: 'bg-sky-500',
    accent: 'border-sky-200',
  },
  TKP: {
    name: 'Tes Karakteristik Pribadi',
    short: 'TKP',
    desc: 'Pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti-radikalisme.',
    badge: 'bg-emerald-100 text-emerald-700',
    bar: 'bg-emerald-500',
    accent: 'border-emerald-200',
  },
};

/** Durasi proporsional dengan SKD asli (100 menit / 110 soal), dibulatkan ke atas per menit. */
export function scaledDurationSec(questionCount: number): number {
  const totalStandard = Object.values(SKD.composition).reduce((a, b) => a + b, 0);
  return Math.ceil((questionCount * SKD.durationMin * 60) / totalStandard / 60) * 60;
}
