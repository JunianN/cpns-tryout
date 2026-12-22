import { CATEGORY_INFO, CATEGORY_ORDER } from '../lib/config';
import { scoreTopics } from '../lib/exam';
import type { Session } from '../types';
import CategoryBadge from './CategoryBadge';

export default function TopicBreakdown({ session }: { session: Session }) {
  const topics = scoreTopics(session);

  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-900">Analisis per topik</h2>
      <p className="mt-1 text-sm text-slate-600">
        Diurutkan dari yang paling perlu dilatih. Topik dengan 1–2 soal belum cukup untuk jadi patokan.
      </p>
      <div className="mt-5 grid items-start gap-4 md:grid-cols-3">
        {CATEGORY_ORDER.map((cat) => {
          const items = topics.filter((t) => t.category === cat);
          if (items.length === 0) return null;
          return (
            <div key={cat} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <CategoryBadge category={cat} />
                <span className="text-xs text-slate-500">{cat === 'TKP' ? 'poin' : 'benar'}</span>
              </div>
              <ul className="mt-4 space-y-3">
                {items.map((t) => (
                  <li key={t.topic}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="text-slate-700">{t.topic}</span>
                      <span className="shrink-0 font-semibold tabular-nums text-slate-900">
                        {cat === 'TKP' ? `${t.score}/${t.maxScore}` : `${t.correct}/${t.total}`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                      <div
                        className={`h-1.5 rounded-full ${CATEGORY_INFO[cat].bar}`}
                        style={{ width: `${(t.score / t.maxScore) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
