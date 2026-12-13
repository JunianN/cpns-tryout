import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/Modal';
import { formatDate, scoreSession } from '../lib/exam';
import { clearFinishedSessions, getFinishedSessions } from '../lib/storage';

export default function History() {
  const [sessions, setSessions] = useState(() => getFinishedSessions());
  const [confirmOpen, setConfirmOpen] = useState(false);

  const clearAll = () => {
    clearFinishedSessions();
    setSessions([]);
    setConfirmOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Riwayat</h1>
          <p className="mt-1 text-sm text-slate-600">Tersimpan di perangkat ini (maksimal 50 sesi terakhir).</p>
        </div>
        {sessions.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            Hapus semua
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-600">Belum ada riwayat ujian.</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Mulai latihan
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {sessions.map((s) => {
            const r = scoreSession(s);
            const isSim = s.config.mode === 'simulasi';
            return (
              <li key={s.id}>
                <Link
                  to={`/hasil/${s.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-slate-50 sm:px-6"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{s.config.title}</p>
                    <p className="text-sm text-slate-500">
                      {formatDate(s.finishedAt ?? s.startedAt)} · {s.questionIds.length} soal
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden gap-3 text-xs text-slate-500 sm:flex">
                      {r.categories.map((c) => (
                        <span key={c.category}>
                          {c.category} <b className={c.passed ? 'text-emerald-600' : 'text-rose-600'}>{c.score}</b>
                        </span>
                      ))}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">{r.totalScore}</p>
                      {isSim && (
                        <p className={`text-xs font-semibold ${r.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {r.passed ? 'Lulus PG' : 'Belum lulus'}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={confirmOpen}
        title="Hapus semua riwayat?"
        confirmLabel="Hapus"
        tone="danger"
        onClose={() => setConfirmOpen(false)}
        onConfirm={clearAll}
      >
        Semua hasil ujian yang tersimpan di perangkat ini akan dihapus permanen.
      </Modal>
    </div>
  );
}
