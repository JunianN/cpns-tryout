import type { Category } from '../types';

/**
 * Aturan SKD menurut KepmenPANRB 674/2026 (seleksi CPNS 2026), nilai ambang batas untuk kebutuhan umum.
 * https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf
 * Cek ulang setiap ada keputusan baru — kisi-kisi dan nilai ambang batas bisa berubah.
 */
export const SKD = {
  durationMin: 100,
  composition: { TWK: 30, TIU: 35, TKP: 45 } as Record<Category, number>,
  passingGrade: { TWK: 65, TIU: 80, TKP: 166 } as Record<Category, number>,
  /** Nilai per soal benar untuk TWK & TIU; nilai maksimal per soal TKP. */
  pointsPerQuestion: 5,
};

export interface TopicGroup {
  name: string;
  /** Jumlah soal di satu simulasi penuh. Latihan memakai perbandingan yang sama. */
  count: number;
  topics: string[];
  /** Topik di luar kisi-kisi terbaru: tidak pernah masuk simulasi, hanya latihan bila diminta. */
  extraTopics?: string[];
}

/**
 * Porsi tiap kelompok materi di satu simulasi. KepmenPANRB hanya menyebut materinya, bukan
 * jumlah soalnya, jadi angkanya pilihan sendiri. Jaga `count` paling banyak setengah isi kelompok di bank soal, supaya dua
 * simulasi berturut-turut tidak mengulang soal.
 */
export const TOPIC_GROUPS: Record<Category, TopicGroup[]> = {
  TWK: [
    { name: 'Nasionalisme & NKRI', count: 4, topics: ['Nasionalisme', 'NKRI', 'Wawasan Nusantara', 'Bhinneka Tunggal Ika'] },
    { name: 'Integritas', count: 2, topics: ['Integritas'] },
    { name: 'Bela negara', count: 2, topics: ['Bela Negara'] },
    { name: 'Pancasila', count: 5, topics: ['Pancasila', 'Sejarah Perumusan Dasar Negara'] },
    {
      name: 'UUD 1945 & lembaga negara',
      count: 10,
      topics: ['UUD 1945', 'Lembaga Negara', 'Tujuan Negara', 'Peraturan Perundang-undangan'],
    },
    {
      name: 'Sejarah bangsa',
      count: 4,
      topics: ['Sejarah Pergerakan Nasional', 'Sejarah Kemerdekaan', 'Sejarah Ketatanegaraan'],
    },
    { name: 'Bahasa negara', count: 3, topics: ['Bahasa Negara'] },
  ],
  TIU: [
    {
      name: 'Verbal',
      count: 14,
      topics: ['Silogisme', 'Penalaran Induktif', 'Penalaran Analitis'],
      extraTopics: ['Sinonim', 'Antonim', 'Analogi', 'Pengelompokan Kata'],
    },
    {
      name: 'Numerik',
      count: 14,
      topics: [
        'Deret Angka',
        'Deret Huruf',
        'Aritmetika',
        'Aritmetika Sosial',
        'Aljabar',
        'Pecahan',
        'Persentase',
        'Perbandingan',
        'Rata-rata',
        'Peluang',
        'Soal Cerita',
      ],
    },
    {
      name: 'Figural',
      count: 7,
      topics: ['Figural Serial', 'Figural Analogi', 'Penalaran Matriks'],
      extraTopics: ['Figural Ketidaksamaan'],
    },
  ],
  // 45 soal untuk 6 aspek: masing-masing 7 atau 8, bergantian antarsimulasi.
  TKP: [
    'Pelayanan Publik',
    'Jejaring Kerja',
    'Sosial Budaya',
    'Teknologi Informasi & Komunikasi',
    'Profesionalisme',
    'Anti-Radikalisme',
  ].map((name) => ({ name, count: 7.5, topics: [name] })),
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
