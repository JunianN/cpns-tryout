import { describeFigure } from '../../lib/figure';
import type { Figural, Figure, OptionKey, PolygonName, Question, Shape } from '../../types';

/**
 * Soal figural digambar dari data bentuk pada kanvas 100 × 100, bukan dari file gambar.
 * `rot` dalam derajat searah jarum jam; `solid` berarti hitam.
 */
const KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];
type Extra = { x?: number; y?: number; r?: number; rot?: number; flip?: boolean; solid?: boolean };

const poly = (name: PolygonName, extra: Extra = {}): Shape => ({ kind: 'poligon', name, x: 50, y: 50, r: 36, ...extra });
const circle = (extra: Extra = {}): Shape => ({ kind: 'lingkaran', x: 50, y: 50, r: 30, ...extra });
const dot = (x: number, y: number, solid = true): Shape => ({ kind: 'lingkaran', x, y, r: 7, solid });
const line = (x1: number, y1: number, x2: number, y2: number): Shape => ({ kind: 'garis', x1, y1, x2, y2 });

function build(
  no: number,
  topic: string,
  text: string,
  options: Figure[],
  answer: OptionKey,
  explanation: string,
  figural?: Figural,
): Question {
  return {
    id: `tiu-${String(no).padStart(3, '0')}`,
    category: 'TIU',
    topic,
    text,
    figural,
    options: options.map((figure, i) => ({ key: KEYS[i], text: describeFigure(figure), figure })),
    answer,
    explanation,
  };
}

const serial = (no: number, cells: Figure[], options: Figure[], answer: OptionKey, explanation: string) =>
  build(no, 'Figural Serial', 'Gambar yang tepat untuk melanjutkan urutan berikut adalah ....', options, answer, explanation, {
    layout: 'serial',
    cells,
  });

const analogi = (no: number, cells: Figure[], options: Figure[], answer: OptionKey, explanation: string) =>
  build(no, 'Figural Analogi', 'Gambar yang tepat untuk mengisi tanda tanya berikut adalah ....', options, answer, explanation, {
    layout: 'analogi',
    cells,
  });

/** Matriks 3 × 3: `cells` berisi delapan gambar, dibaca per baris; kotak kanan bawah adalah yang dicari. */
const matriks = (no: number, cells: Figure[], options: Figure[], answer: OptionKey, explanation: string) =>
  build(no, 'Penalaran Matriks', 'Gambar yang tepat untuk mengisi tanda tanya pada matriks berikut adalah ....', options, answer, explanation, {
    layout: 'matriks',
    cells,
  });

const berbeda = (no: number, options: Figure[], answer: OptionKey, explanation: string) =>
  build(no, 'Figural Ketidaksamaan', 'Empat dari lima gambar berikut memiliki aturan yang sama. Gambar yang berbeda adalah ....', options, answer, explanation);

// --- Serial ---

/** Titik seperti pada mata dadu. */
const DICE: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[30, 30], [70, 70]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[30, 30], [70, 30], [30, 70], [70, 70]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[30, 25], [70, 25], [30, 50], [70, 50], [30, 75], [70, 75]],
};
const dice = (n: number, solid: boolean): Figure => DICE[n].map(([x, y]) => dot(x, y, solid));

const CORNERS: [number, number][] = [[18, 18], [82, 18], [82, 82], [18, 82]];
const corner = (i: number, inner: Shape): Figure => [inner, dot(...CORNERS[i])];
const innerTri = poly('segitiga', { r: 24, y: 53 });
const innerCircle = circle({ r: 20 });

/** Delapan posisi mengelilingi kanvas, searah jarum jam dari kiri atas. */
const RING: [number, number][] = [[20, 20], [50, 20], [80, 20], [80, 50], [80, 80], [50, 80], [20, 80], [20, 50]];
const ring = (black: number, white: number): Figure => [
  poly('persegi', { r: 18 }),
  dot(...RING[black]),
  dot(...RING[white], false),
];

const rays = (...idx: number[]): Figure =>
  idx.map((i) => {
    const a = ((i * 45 - 90) * Math.PI) / 180;
    return line(50, 50, 50 + 38 * Math.cos(a), 50 + 38 * Math.sin(a));
  });

const arrow = (rot: number, solid = false): Figure => [poly('panah', { rot, solid })];

// --- Analogi ---

const nested = (outer: PolygonName, inner: PolygonName): Figure => {
  const y = outer === 'segitiga' ? 58 : 50;
  // Segitiga di dalam bentuk lain digeser sedikit agar terlihat di tengah.
  return [poly(outer, { r: 42, y }), poly(inner, { r: 14, y: inner === 'segitiga' && inner !== outer ? y + 3 : y, solid: true })];
};
const nestedCircle = (outer: PolygonName): Figure => [
  poly(outer, { r: 42, y: outer === 'segitiga' ? 58 : 50 }),
  circle({ r: 12, solid: true }),
];

const QUAD: [number, number][] = [[29, 29], [71, 29], [29, 71], [71, 71]];
const quad = (make: (extra: Extra) => Shape, r: number, ...black: number[]): Figure =>
  QUAD.map(([x, y], i) => make({ x, y, r, solid: black.includes(i) }));
const quadCircles = (...black: number[]) => quad(circle, 15, ...black);
const quadSquares = (...black: number[]) => quad((e) => poly('persegi', e), 21, ...black);

const flag = (rot: number, flip = false): Figure => [poly('bendera', { rot, flip })];
const ell = (rot: number, flip = false, solid = false): Figure => [poly('hurufL', { rot, flip, solid })];

// --- Ketidaksamaan ---

/** Bentuk berisi beberapa titik di bagian tengahnya. */
const filledWith = (name: PolygonName, dots: number): Figure => {
  const cy = name === 'segitiga' ? 58 : 50;
  const spread = dots === 1 ? 0 : 13;
  return [
    poly(name, { r: 42, y: cy }),
    ...Array.from({ length: dots }, (_, i): Shape => {
      const a = ((-90 + (i * 360) / dots) * Math.PI) / 180;
      return { kind: 'lingkaran', x: 50 + spread * Math.cos(a), y: cy + spread * Math.sin(a), r: 4, solid: true };
    }),
  ];
};

const TRIO: [number, number][] = [[50, 27], [27, 70], [73, 70]];
const trio = (make: (extra: Extra) => Shape, r: number, ...black: number[]): Figure =>
  TRIO.map(([x, y], i) => make({ x, y, r, solid: black.includes(i) }));

// --- Matriks ---

const innerSquare = poly('persegi', { r: 26 });
const triangle = (solid = false): Figure => [poly('segitiga', { y: 56, solid })];
const square = (solid = false): Figure => [poly('persegi', { r: 42, solid })];
const disc = (solid = false): Figure => [circle({ solid })];

export const tiuFigural: Question[] = [
  serial(
    71,
    [arrow(0), arrow(45), arrow(90), arrow(135)],
    [arrow(225), arrow(180), arrow(0), arrow(135), arrow(270)],
    'B',
    'Panah berputar 45° searah jarum jam pada setiap langkah: atas, kanan atas, kanan, kanan bawah. Berikutnya panah menghadap ke bawah.',
  ),
  serial(
    72,
    [dice(1, true), dice(2, false), dice(3, true), dice(4, false)],
    [dice(5, false), dice(4, true), dice(6, true), dice(5, true), dice(6, false)],
    'D',
    'Ada dua pola: jumlah titik bertambah satu, dan warnanya bergantian hitam lalu putih. Setelah empat titik putih, berikutnya lima titik hitam.',
  ),
  serial(
    73,
    [corner(0, innerTri), corner(1, innerCircle), corner(2, innerTri), corner(3, innerCircle)],
    [corner(0, innerTri), corner(0, innerCircle), corner(1, innerTri), corner(2, innerTri), corner(1, innerCircle)],
    'A',
    'Titik berpindah searah jarum jam dari sudut ke sudut, sehingga setelah kiri bawah kembali ke kiri atas. Bentuk di tengah bergantian segitiga dan lingkaran, jadi berikutnya segitiga.',
  ),
  serial(
    74,
    [ring(0, 7), ring(1, 6), ring(2, 5), ring(3, 4)],
    [ring(3, 5), ring(4, 5), ring(5, 3), ring(4, 2), ring(4, 3)],
    'E',
    'Titik hitam maju satu posisi searah jarum jam, sedangkan titik putih maju satu posisi berlawanan arah jarum jam. Pada langkah berikutnya titik hitam berada di kanan bawah dan titik putih di kanan tengah.',
  ),
  serial(
    75,
    [rays(0), rays(0, 1), rays(0, 1, 2), rays(0, 1, 2, 3)],
    [rays(0, 1, 2, 3, 4, 5), rays(0, 1, 2, 3, 5), rays(0, 1, 2, 3, 4), rays(0, 4, 5, 6, 7), rays(1, 2, 3, 4)],
    'C',
    'Setiap langkah menambah satu garis dengan jarak 45° searah jarum jam dari garis terakhir. Garis kelima mengarah lurus ke bawah.',
  ),
  analogi(
    76,
    [[poly('segitiga', { y: 56 })], [poly('segitiga', { y: 44, rot: 180, solid: true })], arrow(0)],
    [arrow(0, true), arrow(180), arrow(90, true), arrow(180, true), arrow(270)],
    'D',
    'Segitiga diputar 180° dan warnanya berubah dari putih menjadi hitam. Dengan perubahan yang sama, panah putih yang menghadap ke atas menjadi panah hitam yang menghadap ke bawah.',
  ),
  analogi(
    77,
    [nested('persegi', 'segilima'), nested('segilima', 'persegi'), nested('segitiga', 'segienam')],
    [nested('segienam', 'segitiga'), nested('segitiga', 'segienam'), nested('segienam', 'segienam'), nested('segitiga', 'segitiga'), nestedCircle('segienam')],
    'A',
    'Bentuk luar dan bentuk dalam bertukar tempat. Segitiga yang berisi segi enam menjadi segi enam yang berisi segitiga.',
  ),
  analogi(
    78,
    [ell(0), ell(90), flag(180)],
    [flag(0), flag(90), flag(270, true), flag(180, true), flag(270)],
    'E',
    'Gambar pertama diputar 90° searah jarum jam tanpa dicerminkan. Bendera yang terbalik diputar 90° searah jarum jam lagi, sehingga puncak tiangnya mengarah ke kiri.',
  ),
  analogi(
    79,
    [quadCircles(0, 3), quadCircles(1, 2), quadSquares(0, 1)],
    [quadSquares(0, 1), quadSquares(1, 3), quadSquares(2, 3), quadSquares(0, 2), quadSquares(1, 2)],
    'C',
    'Warna setiap bentuk dibalik: hitam menjadi putih dan putih menjadi hitam. Dua persegi hitam di atas berubah menjadi dua persegi hitam di bawah.',
  ),
  analogi(
    80,
    [ell(0), ell(0, true), arrow(45)],
    [arrow(135), arrow(315), arrow(225), arrow(45), arrow(0)],
    'B',
    'Gambar dicerminkan dari kiri ke kanan. Panah yang mengarah ke kanan atas menjadi panah yang mengarah ke kiri atas.',
  ),
  berbeda(
    81,
    [ell(0, false, true), ell(90, false, true), ell(180, false, true), ell(90, true, true), ell(270, false, true)],
    'D',
    'Empat gambar adalah bentuk L yang sama dengan putaran berbeda. Satu gambar merupakan cerminannya, sehingga tidak dapat diperoleh hanya dengan memutar bentuk yang lain.',
  ),
  berbeda(
    82,
    [
      nested('segilima', 'persegi'),
      nested('persegi', 'persegi'),
      nested('segitiga', 'segitiga'),
      nested('segienam', 'segienam'),
      nested('segilima', 'segilima'),
    ],
    'A',
    'Pada empat gambar, bentuk di dalam sama dengan bentuk di luar. Satu segi lima berisi bentuk lain, yaitu persegi.',
  ),
  berbeda(
    83,
    [filledWith('segitiga', 3), filledWith('segienam', 6), filledWith('persegi', 4), filledWith('segilima', 5), filledWith('segilima', 4)],
    'E',
    'Pada empat gambar, jumlah titik sama dengan jumlah sisi bentuknya. Satu segi lima hanya berisi empat titik.',
  ),
  berbeda(
    84,
    [
      [poly('segilima', { r: 42 }), line(50, 8, 50, 84)],
      [poly('persegi', { r: 50 }), line(33, 14.6, 33, 85.4)],
      [poly('segienam', { r: 40 }), line(15.4, 50, 84.6, 50)],
      [poly('segitiga', { r: 44, y: 58 }), line(50, 14, 50, 80)],
      [poly('persegi', { r: 50 }), line(14.6, 14.6, 85.4, 85.4)],
    ],
    'B',
    'Pada empat gambar, garis membagi bentuk menjadi dua bagian yang sama besar. Pada satu persegi, garisnya tidak melewati tengah sehingga kedua bagiannya tidak sama.',
  ),
  berbeda(
    85,
    [
      trio((e) => poly('panah', e), 17, 0),
      trio((e) => poly('persegi', e), 20, 2),
      trio((e) => poly('segienam', e), 17, 0, 1),
      trio((e) => poly('segitiga', e), 19, 1),
      trio((e) => poly('segilima', e), 18, 2),
    ],
    'C',
    'Pada empat gambar hanya ada satu bentuk hitam. Gambar dengan segi enam memiliki dua bentuk hitam.',
  ),
  matriks(
    99,
    [
      filledWith('persegi', 1), filledWith('persegi', 2), filledWith('persegi', 3),
      filledWith('segitiga', 1), filledWith('segitiga', 2), filledWith('segitiga', 3),
      filledWith('segienam', 1), filledWith('segienam', 2),
    ],
    [filledWith('segienam', 2), filledWith('segitiga', 3), filledWith('segienam', 4), filledWith('persegi', 3), filledWith('segienam', 3)],
    'E',
    'Bentuk luar sama di setiap baris, dan jumlah titik bertambah satu dari kiri ke kanan. Baris ketiga berisi segi enam, dan kolom ketiga selalu berisi tiga titik.',
  ),
  matriks(
    100,
    [triangle(true), square(), disc(), square(), disc(true), triangle(), disc(), triangle()],
    [square(), square(true), triangle(true), disc(true), disc()],
    'B',
    'Setiap baris dan kolom memuat segitiga, persegi, dan lingkaran masing-masing satu kali, dan tepat satu di antaranya hitam. Baris ketiga belum memiliki persegi dan belum memiliki bentuk hitam, jadi jawabannya persegi hitam.',
  ),
  matriks(
    101,
    [arrow(0), arrow(90), arrow(180), arrow(45), arrow(135), arrow(225), arrow(90), arrow(180)],
    [arrow(315), arrow(0), arrow(225), arrow(270), arrow(90)],
    'D',
    'Dari kiri ke kanan panah berputar 90° searah jarum jam, dan dari atas ke bawah berputar 45° searah jarum jam. Panah di kotak terakhir menghadap ke kiri.',
  ),
  matriks(
    102,
    [rays(0, 2), rays(2, 5), rays(0, 5), rays(1, 3), rays(3, 6, 7), rays(1, 6, 7), rays(0, 1, 3), rays(1, 3, 6)],
    [rays(0, 6), rays(0, 1, 3, 6), rays(1, 3), rays(0, 3), rays(1, 6)],
    'A',
    'Gambar ketiga di setiap baris adalah gabungan dua gambar sebelumnya, tetapi garis yang ada di keduanya dihapus. Di baris ketiga, garis ke kanan atas dan ke kanan bawah ada di kedua gambar, jadi yang tersisa garis ke atas dan ke kiri.',
  ),
  matriks(
    103,
    [
      corner(0, innerTri), corner(1, innerCircle), corner(2, innerSquare),
      corner(1, innerTri), corner(2, innerCircle), corner(3, innerSquare),
      corner(2, innerTri), corner(3, innerCircle),
    ],
    [corner(1, innerSquare), corner(0, innerCircle), corner(0, innerSquare), corner(2, innerSquare), corner(0, innerTri)],
    'C',
    'Bentuk di tengah sama di setiap kolom, jadi kolom ketiga berisi persegi. Titik berpindah satu sudut searah jarum jam dari kiri ke kanan: di baris ketiga dari kanan bawah ke kiri bawah, lalu ke kiri atas.',
  ),
];
