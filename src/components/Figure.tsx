import { Fragment } from 'react';
import { describeFigure, polygonPoints } from '../lib/figure';
import type { Figure, Figural } from '../types';

export function FigureView({ figure, className = 'h-20 w-20' }: { figure: Figure; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={describeFigure(figure)}
      className={`shrink-0 rounded-lg border border-slate-300 bg-white text-slate-800 ${className}`}
      stroke="currentColor"
      strokeWidth={3}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {figure.map((s, i) => {
        if (s.kind === 'garis') return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />;
        const fill = s.solid ? 'currentColor' : 'white';
        if (s.kind === 'lingkaran') return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={fill} />;
        return <polygon key={i} points={polygonPoints(s).map((p) => p.join(',')).join(' ')} fill={fill} />;
      })}
    </svg>
  );
}

const CELL = 'h-13 w-13 sm:h-24 sm:w-24';

/** Gambar soal. Serial: gambar berurutan lalu "?". Analogi: A : B = C : ?. Matriks: 3 × 3 dengan "?" di kanan bawah. */
export function QuestionFigure({ figural }: { figural: Figural }) {
  const separators = figural.layout === 'analogi' ? [':', '=', ':'] : [];
  return (
    <div
      className={`mt-5 gap-2 sm:gap-3 ${
        figural.layout === 'matriks' ? 'grid w-fit grid-cols-3' : 'flex flex-wrap items-center'
      }`}
    >
      {figural.cells.map((cell, i) => (
        <Fragment key={i}>
          <FigureView figure={cell} className={CELL} />
          {separators[i] && <span className="text-xl font-semibold text-slate-500">{separators[i]}</span>}
        </Fragment>
      ))}
      <span
        role="img"
        aria-label="Gambar yang dicari"
        className={`grid shrink-0 place-items-center rounded-lg border-2 border-dashed border-slate-400 text-2xl font-bold text-slate-500 ${CELL}`}
      >
        ?
      </span>
    </div>
  );
}
