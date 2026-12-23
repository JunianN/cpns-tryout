import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from '../components/Modal';
import { CATEGORY_INFO, CATEGORY_ORDER, SKD, scaledDurationSec } from '../lib/config';
import { startSession } from '../lib/exam';
import { questionPool } from '../lib/questions';
import { getActiveSession } from '../lib/storage';
import type { Category, SessionConfig } from '../types';

const COUNT_CHOICES = [5, 10, 20, 0]; // 0 = semua soal
const toMinutes = (sec: number) => Math.round(sec / 60);

function simulationConfig(): SessionConfig {
  const counts = Object.fromEntries(
    CATEGORY_ORDER.map((c) => [c, Math.min(SKD.composition[c], questionPool(c).length)]),
  ) as Record<Category, number>;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return {
    mode: 'simulasi',
    title: 'Simulasi SKD',
    counts,
    durationSec: scaledDurationSec(total),
    studyMode: false,
  };
}

export default function Home() {
  const navigate = useNavigate();
  const active = getActiveSession();
  const [pending, setPending] = useState<SessionConfig | null>(null);

  const [category, setCategory] = useState<Category>('TWK');
  const [count, setCount] = useState(10);
  const [studyMode, setStudyMode] = useState(true);
  const [useTimer, setUseTimer] = useState(false);
  const [wantExtra, setWantExtra] = useState(false);

  const sim = simulationConfig();
  const simTotal = Object.values(sim.counts).reduce((a, b) => a + (b ?? 0), 0);
  const simIsFull = CATEGORY_ORDER.every((c) => sim.counts[c] === SKD.composition[c]);

  const extraCount = questionPool(category, true).length - questionPool(category).length;
  const includeExtra = wantExtra && extraCount > 0;
  const available = questionPool(category, includeExtra).length;
  const practiceCount = count === 0 ? available : Math.min(count, available);

  const begin = (config: SessionConfig, force = false) => {
    if (active && !force) {
      setPending(config);
      return;
    }
    const session = startSession(config);
    navigate(`/ujian/${session.id}`);
  };

  const beginPractice = () =>
    begin({
      mode: 'latihan',
      title: `Latihan ${category}`,
      counts: { [category]: practiceCount },
      includeExtra,
      durationSec: useTimer ? scaledDurationSec(practiceCount) : null,
      studyMode,
    });

  return (
    <div className="space-y-10">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Seleksi Kompetensi Dasar</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">Latihan SKD CPNS</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Kerjakan simulasi dengan aturan CAT: {SKD.composition.TWK} soal TWK, {SKD.composition.TIU} soal TIU, dan{' '}
          {SKD.composition.TKP} soal TKP dalam {SKD.durationMin} menit. Atau latih satu materi dengan pembahasan langsung.
        </p>
      </section>

      {active && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-amber-900">Ada ujian yang belum selesai</p>
            <p className="text-sm text-amber-800">
              {active.config.title} · {Object.keys(active.answers).length}/{active.questionIds.length} soal terjawab
            </p>
          </div>
          <Link
            to={`/ujian/${active.id}`}
            className="rounded-lg bg-amber-500 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-amber-600"
          >
            Lanjutkan
          </Link>
        </div>
      )}

      <section className="grid gap-6 md:grid-cols-2">
        {/* Simulasi */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Simulasi SKD</h2>
          <p className="mt-1 text-sm text-slate-600">
            Waktu berjalan terus, pembahasan muncul setelah ujian selesai.
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-3">
            {CATEGORY_ORDER.map((c) => (
              <div key={c} className={`rounded-xl border p-3 text-center ${CATEGORY_INFO[c].accent}`}>
                <dt className="text-xs font-semibold text-slate-500">{c}</dt>
                <dd className="text-2xl font-bold text-slate-900">{sim.counts[c]}</dd>
                <dd className="text-xs text-slate-500">soal</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-slate-600">
            Total {simTotal} soal · {toMinutes(sim.durationSec ?? 0)} menit
          </p>
          {!simIsFull && (
            <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              Bank soal belum lengkap, jadi jumlah soal, durasi, dan passing grade disesuaikan secara proporsional.
            </p>
          )}
          <div className="mt-auto pt-6">
            <button
              type="button"
              onClick={() => begin(sim)}
              className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800"
            >
              Mulai Simulasi
            </button>
          </div>
        </div>

        {/* Latihan */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Latihan per Materi</h2>
          <p className="mt-1 text-sm text-slate-600">Fokus pada satu jenis tes.</p>

          <fieldset className="mt-5">
            <legend className="text-sm font-medium text-slate-700">Materi</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {CATEGORY_ORDER.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-lg border py-2 text-sm font-semibold transition ${
                    category === c
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {CATEGORY_INFO[category].desc} ({available} soal tersedia)
            </p>
          </fieldset>

          <fieldset className="mt-4">
            <legend className="text-sm font-medium text-slate-700">Jumlah soal</legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {COUNT_CHOICES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  className={`rounded-lg border py-2 text-sm font-semibold transition ${
                    count === n
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {n === 0 ? 'Semua' : n}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 mb-6 space-y-2">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={studyMode}
                onChange={(e) => setStudyMode(e.target.checked)}
                className="h-4 w-4 accent-blue-700"
              />
              Mode belajar (pembahasan langsung muncul)
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={useTimer}
                onChange={(e) => setUseTimer(e.target.checked)}
                className="h-4 w-4 accent-blue-700"
              />
              Pakai timer ({toMinutes(scaledDurationSec(practiceCount))} menit)
            </label>
            {extraCount > 0 && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={wantExtra}
                  onChange={(e) => setWantExtra(e.target.checked)}
                  className="h-4 w-4 accent-blue-700"
                />
                Sertakan {extraCount} soal di luar kisi-kisi 2026
              </label>
            )}
          </div>

          <button
            type="button"
            onClick={beginPractice}
            disabled={practiceCount === 0}
            className="mt-auto w-full rounded-xl border border-blue-700 py-3 font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
          >
            Mulai Latihan ({practiceCount} soal)
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Aturan penilaian</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="py-2 pr-4 font-medium">Tes</th>
                <th className="py-2 pr-4 font-medium">Soal</th>
                <th className="py-2 pr-4 font-medium">Penilaian</th>
                <th className="py-2 pr-4 font-medium">Nilai maks.</th>
                <th className="py-2 font-medium">Passing grade</th>
              </tr>
            </thead>
            <tbody className="text-slate-700">
              {CATEGORY_ORDER.map((c) => (
                <tr key={c} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-4 font-semibold">{c}</td>
                  <td className="py-2 pr-4">{SKD.composition[c]}</td>
                  <td className="py-2 pr-4">{c === 'TKP' ? 'Setiap opsi bernilai 1–5' : 'Benar 5, salah/kosong 0'}</td>
                  <td className="py-2 pr-4">{SKD.composition[c] * SKD.pointsPerQuestion}</td>
                  <td className="py-2">{SKD.passingGrade[c]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Peserta lolos SKD jika memenuhi passing grade di ketiga tes. Ambang batas mengacu pada KepmenPANRB 674/2026
          untuk formasi umum dan dapat berubah setiap tahun.
        </p>
      </section>

      <Modal
        open={!!pending}
        title="Mulai ujian baru?"
        confirmLabel="Mulai baru"
        tone="danger"
        onClose={() => setPending(null)}
        onConfirm={() => pending && begin(pending, true)}
      >
        Ujian "{active?.config.title}" yang belum selesai akan dibuang dan tidak masuk riwayat.
      </Modal>
    </div>
  );
}
