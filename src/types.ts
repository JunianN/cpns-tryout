export type Category = 'TWK' | 'TIU' | 'TKP';
export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface Option {
  key: OptionKey;
  text: string;
  /** Hanya untuk TKP: bobot nilai 1–5. */
  score?: number;
}

export interface Question {
  id: string;
  category: Category;
  /** Sub-materi, mis. "Pancasila", "Deret Angka", "Pelayanan Publik". */
  topic: string;
  text: string;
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
