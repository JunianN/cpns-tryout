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

Angka ini mengikuti [KepmenPANRB 674/2026](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf) untuk formasi umum
dan disimpan di [`src/lib/config.ts`](src/lib/config.ts). Perbarui bila ada ketentuan baru dari KemenPANRB.

## Bank soal

| Tes | Jumlah | Cakupan |
| --- | --- | --- |
| TWK | 60 | Pancasila, UUD 1945, lembaga negara, peraturan perundang-undangan, sejarah, wawasan nusantara, bela negara, integritas, bahasa negara |
| TIU | 103 | Silogisme, penalaran induktif, penalaran analitis, deret, aritmetika, soal cerita, peluang, figural (serial, analogi, matriks), dan 25 soal di luar kisi-kisi 2026 |
| TKP | 90 | Pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, anti-radikalisme |

Semua soal ditulis sendiri dan dilengkapi pembahasan.

Setiap simulasi memakai porsi materi yang tetap:

| Tes | Porsi per simulasi |
| --- | --- |
| TWK | UUD 1945 & lembaga negara 10, Pancasila 5, nasionalisme & NKRI 4, sejarah bangsa 4, bahasa negara 3, integritas 2, bela negara 2 |
| TIU | Verbal 14, numerik 14, figural 7 |
| TKP | 7–8 soal untuk masing-masing dari 6 aspek, bergantian antarsimulasi |

KepmenPANRB hanya menyebut materinya, bukan jumlah soal per submateri, jadi porsi ini pilihan proyek ini dan bisa diubah lewat `TOPIC_GROUPS` di
[`src/lib/config.ts`](src/lib/config.ts). Latihan per materi memakai perbandingan yang sama.

Sinonim, antonim, analogi verbal, pengelompokan kata, dan figural ketidaksamaan (25 soal) tidak tercantum di kisi-kisi
2026. Soal-soal itu tidak pernah masuk simulasi, tetapi bisa disertakan di latihan TIU lewat kotak centang.

Di dalam tiap kelompok, soal yang paling jarang muncul di riwayat didahulukan, dan urutan pilihan A–E diacak di setiap
sesi. Isi tiap kelompok setidaknya dua kali porsinya, jadi dua simulasi berturut-turut tidak mengulang soal.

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
├── data/questions/   # bank soal: twk.ts, tiu.ts, tiu-figural.ts, tkp.ts
├── lib/
│   ├── config.ts     # komposisi, porsi materi, durasi, passing grade
│   ├── exam.ts       # membuat sesi, penilaian, format waktu
│   ├── figure.ts     # geometri dan deskripsi gambar soal figural
│   ├── questions.ts  # indeks bank soal
│   └── storage.ts    # persistensi localStorage
├── components/       # Layout, Modal, OptionList, Figure, TopicBreakdown, CategoryBadge
└── pages/            # Home, Exam, Result, History
```

## Menambah soal

Tambahkan objek ke file kategori yang sesuai di `src/data/questions/`. ID harus unik, dan
`topic` harus terdaftar di `TOPIC_GROUPS` (`src/lib/config.ts`), di `topics` atau `extraTopics` bila di luar kisi-kisi.

- **TWK/TIU**: isi `answer` dengan kunci (`'A'`–`'E'`).
- **TKP**: beri setiap opsi `score` 1–5, masing-masing tepat satu kali.
- **TIU figural**: tambahkan di `tiu-figural.ts` dengan fungsi `serial`, `analogi`, `matriks`, atau `berbeda`. Gambar disusun dari data
  bentuk dan dirender sebagai SVG, jadi tidak perlu file gambar.

`npm test` akan gagal bila ada ID ganda, kunci tidak valid, bobot TKP tidak lengkap, topik belum terdaftar, atau isi
suatu kelompok materi kurang dari dua kali porsinya. Karena urutan pilihan diacak, jangan menyebut huruf pilihan di pembahasan (mis. "pilihan D");
sebutkan isinya. Buat panjang pilihan setara, agar jawaban terbaik tidak bisa ditebak dari panjangnya. Hindari juga opsi seperti "semua jawaban di atas benar".

## Rencana pengembangan

1. Perbanyak bank soal dari 2× menjadi sekitar 3× komposisi SKD agar setiap simulasi lebih bervariasi.
2. Statistik per topik gabungan dari seluruh riwayat (sekarang baru per sesi), dan latihan ulang soal yang salah.
3. PWA/offline.
4. Backend (mis. Supabase) untuk akun, sinkronisasi riwayat, panel admin soal, dan leaderboard.

---

Media latihan mandiri. Tidak berafiliasi dengan BKN maupun KemenPANRB. Seluruh soal contoh dibuat sendiri.
