# Tryout CPNS — Latihan SKD

Aplikasi web untuk latihan dan simulasi **Seleksi Kompetensi Dasar (SKD) CPNS**: TWK, TIU, dan TKP, dengan aturan penilaian ala CAT BKN.

## Fitur

- **Simulasi SKD** — 30 TWK + 35 TIU + 45 TKP, 100 menit, timer berjalan terus (tetap jalan walau halaman di-refresh), pembahasan setelah selesai.
- **Latihan per materi** — pilih TWK/TIU/TKP dan jumlah soal; opsional *mode belajar* (pembahasan langsung muncul) dan timer.
- **Navigasi soal ala CAT** — grid nomor soal, tandai *ragu-ragu*, hapus jawaban, pintasan keyboard (A–E, ← / →).
- **Hasil & pembahasan** — nilai per tes vs passing grade, analisis per topik, filter soal belum tepat / kosong / ragu-ragu, bobot setiap opsi TKP.
- **Riwayat** — 50 sesi terakhir tersimpan di `localStorage`, tanpa akun dan tanpa backend.

## Aturan penilaian

| Tes | Soal | Penilaian | Maks. | Passing grade |
| --- | --- | --- | --- | --- |
| TWK | 30 | Benar 5, salah/kosong 0 | 150 | 65 |
| TIU | 35 | Benar 5, salah/kosong 0 | 175 | 80 |
| TKP | 45 | Setiap opsi bernilai 1–5 | 225 | 166 |

Nilai ini ada di [`src/lib/config.ts`](src/lib/config.ts). Perbarui bila ada ketentuan baru dari KemenPANRB.

## Bank soal

| Tes | Jumlah | Cakupan |
| --- | --- | --- |
| TWK | 33 | Pancasila, UUD 1945, lembaga negara, sejarah, wawasan nusantara, bela negara, integritas, bahasa negara |
| TIU | 42 | Sinonim, antonim, analogi, silogisme, penalaran analitis, deret, aritmetika, soal cerita, peluang |
| TKP | 90 | Pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti-radikalisme |

Semua soal ditulis sendiri dan dilengkapi pembahasan. Penyusunan sesi mendahulukan soal yang paling jarang
muncul di riwayat, dan urutan pilihan A–E diacak di setiap sesi. Soal TKP cukup untuk dua simulasi
berturut-turut tanpa pengulangan, sedangkan sebagian besar soal TWK dan TIU masih terulang.

## Tech stack

- **Vite + React 19 + TypeScript**: cepat, ringan, cukup untuk aplikasi client-side.
- **Tailwind CSS v4**: styling langsung di komponen.
- **React Router (HashRouter)**: bisa di-deploy ke hosting statis mana pun (GitHub Pages, Netlify, Vercel) tanpa konfigurasi rewrite.
- **localStorage**: menyimpan sesi aktif dan riwayat.
- **Vitest**: unit test untuk logika penilaian dan validasi bank soal.

## Menjalankan

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # unit test
npm run build     # type-check + build ke dist/
```

## Deploy

Live di **https://juniann.github.io/cpns-tryout/**

Setiap push ke `master` otomatis menjalankan test, build, lalu deploy ke GitHub Pages lewat
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Build memakai `base: './'`, jadi `dist/`
juga bisa di-host di sub-path mana pun.

## Struktur

```
src/
├── data/questions/   # bank soal: twk.ts, tiu.ts, tkp.ts
├── lib/
│   ├── config.ts     # komposisi, durasi, passing grade
│   ├── exam.ts       # membuat sesi, penilaian, format waktu
│   ├── questions.ts  # indeks bank soal
│   └── storage.ts    # persistensi localStorage
├── components/       # Layout, Modal, OptionList, TopicBreakdown, CategoryBadge
└── pages/            # Home, Exam, Result, History
```

## Menambah soal

Tambahkan objek ke file kategori yang sesuai di `src/data/questions/`. ID harus unik.

- **TWK/TIU**: isi `answer` dengan kunci (`'A'`–`'E'`).
- **TKP**: beri setiap opsi `score` 1–5, masing-masing tepat satu kali.

`npm test` akan gagal bila ada ID ganda, kunci tidak valid, bobot TKP tidak lengkap, atau jumlah soal suatu kategori
kurang dari komposisi SKD. Karena urutan pilihan diacak, jangan menyebut huruf pilihan di pembahasan (mis. "pilihan D");
sebutkan isinya. Buat panjang pilihan setara, agar jawaban terbaik tidak bisa ditebak dari panjangnya. Hindari juga opsi seperti "semua jawaban di atas benar".

## Rencana pengembangan

1. Perbanyak bank soal sampai sekitar 3× komposisi SKD agar setiap simulasi lebih bervariasi.
2. Soal bergambar (TIU figural): tambahkan field `image` pada `Question`.
3. Statistik per topik gabungan dari seluruh riwayat (sekarang baru per sesi), dan latihan ulang soal yang salah.
4. PWA/offline.
5. Backend (mis. Supabase) untuk akun, sinkronisasi riwayat, panel admin soal, dan leaderboard.

---

Media latihan mandiri. Tidak berafiliasi dengan BKN maupun KemenPANRB. Seluruh soal contoh dibuat sendiri.
