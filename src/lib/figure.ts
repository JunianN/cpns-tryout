import type { Figure, Point, PolygonName, Shape } from '../types';

function ngon(n: number, offsetDeg = 0): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const a = ((-90 + offsetDeg + (i * 360) / n) * Math.PI) / 180;
    return [Math.cos(a), Math.sin(a)];
  });
}

/** Titik-titik bentuk pada ukuran 1, berpusat di (0, 0), menghadap ke atas. */
const POLYGONS: Record<PolygonName, { label: string; points: Point[] }> = {
  segitiga: { label: 'segitiga', points: ngon(3) },
  persegi: { label: 'persegi', points: ngon(4, 45) },
  segilima: { label: 'segi lima', points: ngon(5) },
  segienam: { label: 'segi enam', points: ngon(6) },
  panah: {
    label: 'panah',
    points: [[0, -1], [0.75, -0.15], [0.28, -0.15], [0.28, 1], [-0.28, 1], [-0.28, -0.15], [-0.75, -0.15]],
  },
  hurufL: { label: 'bentuk L', points: [[-0.65, -1], [-0.15, -1], [-0.15, 0.5], [0.75, 0.5], [0.75, 1], [-0.65, 1]] },
  bendera: { label: 'bendera', points: [[-0.6, -1], [0.75, -0.5], [-0.35, 0], [-0.35, 1], [-0.6, 1]] },
};

type PolygonShape = Extract<Shape, { kind: 'poligon' }>;

/** Titik akhir poligon pada kanvas 100 × 100: dicerminkan, diputar searah jarum jam, lalu digeser. */
export function polygonPoints({ name, x, y, r, rot = 0, flip = false }: PolygonShape): Point[] {
  const a = (rot * Math.PI) / 180;
  return POLYGONS[name].points.map(([px, py]) => {
    const fx = flip ? -px : px;
    return [x + r * (fx * Math.cos(a) - py * Math.sin(a)), y + r * (fx * Math.sin(a) + py * Math.cos(a))];
  });
}

/**
 * Sidik gambar berdasarkan titik-titik yang benar-benar tergambar. Dua gambar yang terlihat sama
 * (mis. persegi dan persegi yang diputar 90°) menghasilkan sidik yang sama.
 */
export function figureKey(figure: Figure): string {
  const p = ([x, y]: Point) => `${Math.round(x)},${Math.round(y)}`;
  return figure
    .map((s) => {
      if (s.kind === 'lingkaran') return `o${p([s.x, s.y])}r${s.r}${s.solid ? '#' : ''}`;
      if (s.kind === 'garis') return `l${[p([s.x1, s.y1]), p([s.x2, s.y2])].sort().join(' ')}`;
      return `p${polygonPoints(s).map(p).sort().join(' ')}${s.solid ? '#' : ''}`;
    })
    .sort()
    .join('|');
}

function position(x: number, y: number): string {
  const v = y < 40 ? 'atas' : y > 60 ? 'bawah' : '';
  const h = x < 40 ? 'kiri' : x > 60 ? 'kanan' : '';
  return v || h ? ` di ${[h, v].filter(Boolean).join(' ')}` : '';
}

/** Deskripsi gambar untuk pembaca layar. */
export function describeFigure(figure: Figure): string {
  return figure
    .map((s) => {
      if (s.kind === 'garis') return `garis dari${position(s.x1, s.y1) || ' tengah'} ke${position(s.x2, s.y2) || ' tengah'}`;
      const tone = s.solid ? 'hitam' : 'putih';
      if (s.kind === 'lingkaran') return `${s.r <= 8 ? 'titik' : 'lingkaran'} ${tone}${position(s.x, s.y)}`;
      const turn = `${s.flip ? ' dicerminkan' : ''}${s.rot ? ` diputar ${s.rot} derajat` : ''}`;
      return `${POLYGONS[s.name].label} ${tone}${turn}${position(s.x, s.y)}`;
    })
    .join(', ');
}
