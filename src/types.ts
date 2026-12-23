export type Category = 'TWK' | 'TIU' | 'TKP';
export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type Point = [number, number];
export type PolygonName = 'segitiga' | 'persegi' | 'segilima' | 'segienam' | 'panah' | 'hurufL' | 'bendera';

/** Bentuk pada kanvas 100 × 100. `rot` dalam derajat searah jarum jam, `solid` berarti hitam. */
export type Shape =
  | { kind: 'poligon'; name: PolygonName; x: number; y: number; r: number; rot?: number; flip?: boolean; solid?: boolean }
  | { kind: 'lingkaran'; x: number; y: number; r: number; solid?: boolean }
  | { kind: 'garis'; x1: number; y1: number; x2: number; y2: number };

export type Figure = Shape[];

/** Gambar pada soal figural; gambar terakhir selalu "?" yang harus dicari. */
export interface Figural {
  layout: 'serial' | 'analogi' | 'matriks';
  cells: Figure[];
}

export interface Option {
  key: OptionKey;
  /** Untuk pilihan bergambar: deskripsi gambar bagi pembaca layar. */
  text: string;
  figure?: Figure;
  /** Hanya untuk TKP: bobot nilai 1–5. */
  score?: number;
}

export interface Question {
  id: string;
  category: Category;
  /** Sub-materi, mis. "Pancasila", "Deret Angka", "Pelayanan Publik". */
  topic: string;
  text: string;
  /** Hanya untuk soal figural serial, analogi, dan matriks. */
  figural?: Figural;
  options: Option[];
  /** Kunci jawaban untuk TWK & TIU. TKP tidak punya kunci tunggal. */
  answer?: OptionKey;
  explanation: string;
}

export type Mode = 'simulasi' | 'latihan';

export interface SessionConfig {
  mode: Mode;
  title: string;
  counts: Partial<Record<Category, number>>;
  /** Hanya untuk latihan: ikutkan juga soal di luar kisi-kisi terbaru. */
  includeExtra?: boolean;
  /** null = tanpa batas waktu. */
  durationSec: number | null;
  /** Mode belajar: pembahasan langsung muncul setelah menjawab. */
  studyMode: boolean;
}

export interface Session {
  id: string;
  config: SessionConfig;
  questionIds: string[];
  /**
   * Urutan tampil pilihan per soal, berisi key asli dari bank soal. Sesi lama tidak punya field ini.
   * `answers` selalu menyimpan key asli, bukan huruf yang tampil di layar.
   */
  optionOrder?: Record<string, OptionKey[]>;
  answers: Partial<Record<string, OptionKey>>;
  flagged: string[];
  current: number;
  startedAt: number;
  finishedAt?: number;
}

export interface CategoryResult {
  category: Category;
  total: number;
  answered: number;
  correct: number;
  score: number;
  maxScore: number;
  passingGrade: number;
  /** true jika passing grade diskalakan karena jumlah soal tidak standar. */
  scaled: boolean;
  passed: boolean;
}

export interface TopicResult {
  category: Category;
  topic: string;
  total: number;
  correct: number;
  score: number;
  maxScore: number;
}

export interface SessionResult {
  totalScore: number;
  maxScore: number;
  categories: CategoryResult[];
  passed: boolean;
  durationUsedSec: number;
}
