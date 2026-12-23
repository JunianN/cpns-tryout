import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import CategoryBadge from '../components/CategoryBadge';
import { QuestionFigure } from '../components/Figure';
import Modal from '../components/Modal';
import OptionList from '../components/OptionList';
import { CATEGORY_ORDER } from '../lib/config';
import { finishTime, formatDuration, OPTION_KEYS, orderedOptions, questionScore } from '../lib/exam';
import { getQuestion } from '../lib/questions';
import { getSession, saveSession, setActiveSessionId } from '../lib/storage';
import type { OptionKey, Question, Session } from '../types';

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export default function Exam() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | undefined>(() => getSession(id));
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const now = useNow();

  const questions = useMemo(
    () => (session?.questionIds.map(getQuestion).filter(Boolean) as Question[]) ?? [],
    [session?.questionIds],
  );

  const update = useCallback((fn: (s: Session) => Session) => {
    const current = sessionRef.current;
    if (!current || current.finishedAt) return;
    const next = fn(current);
    sessionRef.current = next;
    saveSession(next);
    setSession(next);
  }, []);

  const finish = useCallback(() => {
    const current = sessionRef.current;
    if (!current) return;
    if (!current.finishedAt) saveSession({ ...current, finishedAt: finishTime(current, Date.now()) });
    setActiveSessionId(null);
    navigate(`/hasil/${current.id}`, { replace: true });
  }, [navigate]);

  const endAt = session?.config.durationSec ? session.startedAt + session.config.durationSec * 1000 : null;
  const remainingSec = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : null;
  const elapsedSec = session ? Math.floor((now - session.startedAt) / 1000) : 0;

  // Waktu habis → selesai otomatis.
  useEffect(() => {
    if (remainingSec === 0) finish();
  }, [remainingSec, finish]);

  const current = session?.current ?? 0;
  const question = questions[current];
  const selected = question ? session?.answers[question.id] : undefined;
  const order = question ? session?.optionOrder?.[question.id] : undefined;
  const studyMode = session?.config.studyMode ?? false;
  const revealed = studyMode && !!selected;

  const goTo = useCallback(
    (index: number) => {
      update((s) => ({ ...s, current: Math.min(Math.max(index, 0), s.questionIds.length - 1) }));
      setNavOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [update],
  );

  const select = useCallback(
    (key: OptionKey) =>
      update((s) => {
        const qid = s.questionIds[s.current];
        // Di mode belajar jawaban dikunci setelah dipilih agar pembahasan bermakna.
        if (s.config.studyMode && s.answers[qid]) return s;
        return { ...s, answers: { ...s.answers, [qid]: key } };
      }),
    [update],
  );

  const clearAnswer = () =>
    update((s) => {
      const answers = { ...s.answers };
      delete answers[s.questionIds[s.current]];
      return { ...s, answers };
    });

  const toggleFlag = () =>
    update((s) => {
      const qid = s.questionIds[s.current];
      const flagged = s.flagged.includes(qid) ? s.flagged.filter((f) => f !== qid) : [...s.flagged, qid];
      return { ...s, flagged };
    });

  // Pintasan keyboard: A–E memilih jawaban sesuai huruf di layar, ←/→ berpindah soal.
  useEffect(() => {
    if (confirmOpen || !question) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const option = orderedOptions(question, order)[(OPTION_KEYS as string[]).indexOf(e.key.toUpperCase())];
      if (option) select(option.key);
      else if (e.key === 'ArrowRight') goTo(current + 1);
      else if (e.key === 'ArrowLeft') goTo(current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmOpen, select, goTo, current, question, order]);

  if (!session) return <Navigate to="/" replace />;
  if (session.finishedAt) return <Navigate to={`/hasil/${session.id}`} replace />;
  if (!question) return <Navigate to="/" replace />;

  const answeredCount = Object.keys(session.answers).length;
  const flaggedCount = session.flagged.length;
  const blankCount = questions.length - answeredCount;
  const isFlagged = session.flagged.includes(question.id);
  const answerLabel = OPTION_KEYS[orderedOptions(question, order).findIndex((o) => o.key === question.answer)];
  const isLast = current === questions.length - 1;
  const lowTime = remainingSec !== null && remainingSec <= 300;

  const grid = (
    <div className="space-y-4">
      {CATEGORY_ORDER.map((cat) => {
        const items = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.category === cat);
        if (items.length === 0) return null;
        return (
          <div key={cat}>
            <p className="mb-2 text-xs font-semibold text-slate-500">{cat}</p>
            <div className="grid grid-cols-6 gap-1.5">
              {items.map(({ q, i }) => {
                const answered = !!session.answers[q.id];
                const flagged = session.flagged.includes(q.id);
                const tone = flagged
                  ? 'bg-amber-400 text-white border-amber-400'
                  : answered
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400';
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Soal ${i + 1}`}
                    aria-current={i === current}
                    className={`h-9 rounded-md border text-xs font-semibold ${tone} ${
                      i === current ? 'ring-2 ring-blue-600 ring-offset-1' : ''
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-emerald-500" /> Dijawab
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-amber-400" /> Ragu-ragu
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border border-slate-300 bg-white" /> Belum
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{session.config.title}</p>
            <p className="text-xs text-slate-500">
              {answeredCount}/{questions.length} terjawab
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`rounded-lg px-3 py-1.5 font-mono text-lg font-semibold tabular-nums ${
                lowTime ? 'animate-pulse bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-800'
              }`}
              title={remainingSec !== null ? 'Sisa waktu' : 'Waktu berjalan'}
            >
              {formatDuration(remainingSec ?? elapsedSec)}
            </div>
            <button
              type="button"
              onClick={() => setNavOpen((v) => !v)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 lg:hidden"
            >
              Soal
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Selesai
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1fr_300px]">
        <article className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-slate-900">Soal {current + 1}</span>
            <CategoryBadge category={question.category} />
            <span className="text-slate-500">· {question.topic}</span>
          </div>

          <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-900">{question.text}</p>
          {question.figural && <QuestionFigure figural={question.figural} />}

          <div className="mt-6">
            {/* key per soal: elemen opsi dibuat ulang agar fokus/outline dari soal sebelumnya tidak terbawa. */}
            <OptionList
              key={question.id}
              question={question}
              order={order}
              selected={selected}
              reveal={revealed}
              onSelect={select}
            />
          </div>

          {revealed && (
            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700">
              <p className="mb-1 font-semibold text-blue-900">
                {question.category === 'TKP'
                  ? `Nilai jawabanmu: ${questionScore(question, selected)} dari 5`
                  : selected === question.answer
                    ? 'Jawabanmu benar'
                    : `Kurang tepat. Jawaban benar: ${answerLabel}`}
              </p>
              <p className="leading-relaxed">{question.explanation}</p>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-2 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 0}
              aria-label="Soal sebelumnya"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 sm:px-4"
            >
              ←<span className="hidden sm:inline"> Sebelumnya</span>
            </button>
            <div className="flex gap-1 sm:gap-2">
              {!studyMode && (
                // Selalu dirender (disembunyikan bila kosong) agar tombol Ragu-ragu tidak bergeser.
                <button
                  type="button"
                  onClick={clearAnswer}
                  disabled={!selected}
                  aria-hidden={!selected}
                  tabIndex={selected ? 0 : -1}
                  className={`rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 ${
                    selected ? '' : 'invisible'
                  }`}
                >
                  Hapus<span className="hidden sm:inline"> jawaban</span>
                </button>
              )}
              <button
                type="button"
                onClick={toggleFlag}
                className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                  isFlagged
                    ? 'border-amber-400 bg-amber-400 text-white'
                    : 'border-amber-300 text-amber-700 hover:bg-amber-50'
                }`}
              >
                Ragu-ragu
              </button>
            </div>
            {isLast ? (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Selesai
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goTo(current + 1)}
                aria-label="Soal selanjutnya"
                className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800 sm:px-4"
              >
                <span className="hidden sm:inline">Selanjutnya </span>→
              </button>
            )}
          </div>
          <p className="mt-4 hidden text-xs text-slate-400 sm:block">
            Pintasan: tekan A–E untuk menjawab, ← / → untuk berpindah soal.
          </p>
        </article>

        {/* Mobile: bottom sheet di atas konten. Desktop (lg): panel samping yang selalu tampil. */}
        <aside
          className={`${
            navOpen ? 'block' : 'hidden'
          } fixed inset-x-0 bottom-0 z-40 max-h-[75vh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white p-5 shadow-2xl lg:sticky lg:top-22 lg:z-auto lg:block lg:h-fit lg:max-h-[calc(100vh-7rem)] lg:rounded-2xl lg:border lg:shadow-sm`}
        >
          <div className="mb-4 flex items-center justify-between">
            <p className="font-semibold text-slate-900">Navigasi soal</p>
            <button
              type="button"
              onClick={() => setNavOpen(false)}
              className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              Tutup
            </button>
          </div>
          {grid}
        </aside>
      </div>

      {navOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setNavOpen(false)}
          role="presentation"
        />
      )}

      <Modal
        open={confirmOpen}
        title="Akhiri ujian?"
        confirmLabel="Ya, selesai"
        cancelLabel="Kembali"
        onClose={() => setConfirmOpen(false)}
        onConfirm={finish}
      >
        <ul className="space-y-1">
          <li>
            Terjawab: <b className="text-slate-900">{answeredCount}</b> soal
          </li>
          <li>
            Ragu-ragu: <b className="text-slate-900">{flaggedCount}</b> soal
          </li>
          <li>
            Belum dijawab: <b className={blankCount ? 'text-rose-600' : 'text-slate-900'}>{blankCount}</b> soal
          </li>
        </ul>
        <p className="mt-3">Jawaban tidak bisa diubah setelah ujian diakhiri.</p>
      </Modal>
    </div>
  );
}
