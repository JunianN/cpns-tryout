import { OPTION_KEYS, orderedOptions } from '../lib/exam';
import type { OptionKey, Question } from '../types';
import { FigureView } from './Figure';

interface OptionListProps {
  question: Question;
  /** Urutan tampil pilihan (key asli). Huruf di layar mengikuti posisi, bukan key asli. */
  order?: OptionKey[];
  selected?: OptionKey;
  /** Tampilkan kunci jawaban / bobot nilai TKP. */
  reveal?: boolean;
  onSelect?: (key: OptionKey) => void;
}

export default function OptionList({ question, order, selected, reveal = false, onSelect }: OptionListProps) {
  const isTkp = question.category === 'TKP';
  const interactive = !!onSelect && !reveal;
  const isFigural = question.options.some((o) => o.figure);
  const itemLayout = isFigural ? 'h-full flex-col items-center gap-2' : 'items-start gap-3';

  return (
    <ul className={isFigural ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-5' : 'space-y-2.5'} role="radiogroup">
      {orderedOptions(question, order).map((opt, i) => {
        const isSelected = selected === opt.key;
        const isKey = !isTkp && question.answer === opt.key;
        const isBestTkp = isTkp && opt.score === 5;

        let tone = 'border-slate-200 bg-white';
        let keyTone = 'bg-slate-100 text-slate-600';
        if (reveal) {
          if (isKey || isBestTkp) {
            tone = 'border-emerald-400 bg-emerald-50';
            keyTone = 'bg-emerald-500 text-white';
          } else if (isSelected) {
            tone = isTkp ? 'border-amber-400 bg-amber-50' : 'border-rose-400 bg-rose-50';
            keyTone = isTkp ? 'bg-amber-500 text-white' : 'bg-rose-500 text-white';
          }
        } else if (isSelected) {
          tone = 'border-blue-600 bg-blue-50 ring-1 ring-blue-600';
          keyTone = 'bg-blue-700 text-white';
        }

        const content = (
          <>
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${keyTone}`}
            >
              {OPTION_KEYS[i]}
            </span>
            {opt.figure ? (
              <FigureView figure={opt.figure} />
            ) : (
              <span className="flex-1 pt-1 text-left leading-relaxed">{opt.text}</span>
            )}
            {reveal && isTkp && (
              <span className="shrink-0 rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {opt.score} poin
              </span>
            )}
            {reveal && isSelected && (
              <span className="shrink-0 pt-1 text-xs font-medium text-slate-500">Jawabanmu</span>
            )}
          </>
        );

        return (
          <li key={opt.key}>
            {interactive ? (
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelect(opt.key)}
                className={`flex w-full ${itemLayout} rounded-xl border p-3 transition hover:border-blue-400 ${tone}`}
              >
                {content}
              </button>
            ) : (
              <div className={`flex ${itemLayout} rounded-xl border p-3 ${tone}`}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
