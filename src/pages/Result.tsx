import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';
import { QuestionFigure } from '../components/Figure';
import OptionList from '../components/OptionList';
import TopicBreakdown from '../components/TopicBreakdown';
import { CATEGORY_INFO } from '../lib/config';
import { formatDate, formatDuration, isCorrect, questionScore, scoreSession, startSession } from '../lib/exam';
import { getQuestion } from '../lib/questions';
import { getSession } from '../lib/storage';
import type { Question } from '../types';

type Filter = 'semua' | 'salah' | 'kosong' | 'ragu';

const FILTER_LABEL: Record<Filter, string> = {
  semua: 'Semua',
  salah: 'Belum tepat',
  kosong: 'Tidak dijawab',
  ragu: 'Ragu-ragu',
};

export default function Result() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const session = useMemo(() => getSession(id), [id]);
  const [filter, setFilter] = useState<Filter>('semua');

  const questions = useMemo(
    () => (session?.questionIds.map(getQuestion).filter(Boolean) as Question[]) ?? [],
    [session],
  );

  if (!session) return <Navigate to="/riwayat" replace />;
  if (!session.finishedAt) return <Navigate to={`/ujian/${session.id}`} replace />;

  const result = scoreSession(session);
  const isSim = session.config.mode === 'simulasi';
  const percent = result.maxScore ? Math.round((result.totalScore / result.maxScore) * 100) : 0;

  const reviewItems = questions
    .map((q, i) => ({ q, i, answer: session.answers[q.id] }))
    .filter(({ q, answer }) => {
      if (filter === 'kosong') return !answer;
      if (filter === 'salah') return !!answer && !isCorrect(q, answer);
      if (filter === 'ragu') return session.flagged.includes(q.id);
      return true;
    });

  const retry = () => {
    const next = startSession(session.config);
    navigate(`/ujian/${next.id}`);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">{formatDate(session.finishedAt)}</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Hasil {session.config.title}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Waktu pengerjaan {formatDuration(result.durationUsedSec)}
              {session.config.durationSec ? ` dari ${formatDuration(session.config.durationSec)}` : ''}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm text-slate-500">Total nilai</p>
            <p className="text-4xl font-bold text-slate-900">
              {result.totalScore}
              <span className="text-lg font-medium text-slate-400"> / {result.maxScore}</span>
            </p>
            {isSim ? (
              <span
                className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                  result.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}
              >
                {result.passed ? 'Memenuhi passing grade' : 'Belum memenuhi passing grade'}
              </span>
            ) : (
              <p className="mt-1 text-sm text-slate-600">{percent}% dari nilai maksimal</p>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {result.categories.map((c) => {
            const pct = Math.min(100, (c.score / c.maxScore) * 100);
            const pgPct = Math.min(100, (c.passingGrade / c.maxScore) * 100);
            return (
              <div key={c.category} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">{CATEGORY_INFO[c.category].name}</span>
                  {c.passed ? (
                    <span className="text-xs font-semibold text-emerald-600">Lulus</span>
                  ) : (
                    <span className="text-xs font-semibold text-rose-600">Belum</span>
                  )}
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {c.score}
                  <span className="text-sm font-medium text-slate-400"> / {c.maxScore}</span>
                </p>
                <div className="relative mt-3 h-2 rounded-full bg-slate-100">
                  <div className={`h-2 rounded-full ${CATEGORY_INFO[c.category].bar}`} style={{ width: `${pct}%` }} />
                  <div
                    className="absolute -top-1 h-4 w-0.5 bg-slate-800"
                    style={{ left: `${pgPct}%` }}
                    title={`Passing grade ${c.passingGrade}`}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Passing grade {c.passingGrade}
                  {c.scaled && ' (disesuaikan)'} ·{' '}
                  {c.category === 'TKP'
                    ? `${c.correct} jawaban bernilai 5`
                    : `${c.correct} benar dari ${c.total}`}
                  {c.answered < c.total && ` · ${c.total - c.answered} kosong`}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={retry}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Ulangi dengan soal acak
          </button>
          <Link
            to="/"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Ke beranda
          </Link>
        </div>
      </section>

      <TopicBreakdown session={session} />

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">Pembahasan</h2>
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-200/60 p-1">
            {(Object.keys(FILTER_LABEL) as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                  filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {FILTER_LABEL[f]}
              </button>
            ))}
          </div>
        </div>

        {reviewItems.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Tidak ada soal pada filter ini.
          </p>
        ) : (
          <ol className="mt-5 space-y-5">
            {reviewItems.map(({ q, i, answer }) => (
              <li key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-slate-900">Soal {i + 1}</span>
                  <CategoryBadge category={q.category} />
                  <span className="text-slate-500">· {q.topic}</span>
                  <span className="ml-auto text-xs font-semibold text-slate-500">
                    {answer ? `+${questionScore(q, answer)} poin` : 'Tidak dijawab'}
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-900">{q.text}</p>
                {q.figural && <QuestionFigure figural={q.figural} />}
                <div className="mt-4">
                  <OptionList question={q} order={session.optionOrder?.[q.id]} selected={answer} reveal />
                </div>
                <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">Pembahasan: </span>
                  {q.explanation}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
