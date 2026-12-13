import type { Question } from '../../types';

/** Setiap opsi TKP berbobot 1–5. Tidak ada jawaban salah, hanya yang paling tepat. */
export const tkp: Question[] = [
  {
    id: 'tkp-001',
    category: 'TKP',
    topic: 'Pelayanan Publik',
    text: 'Sepuluh menit sebelum jam layanan berakhir, seorang warga datang mengurus dokumen yang ia perlukan esok pagi. Sikap Anda adalah ....',
    options: [
      { key: 'A', text: 'Memintanya kembali besok karena layanan hampir tutup', score: 2 },
      { key: 'B', text: 'Melayaninya sampai selesai sesuai prosedur karena kebutuhannya mendesak', score: 5 },
      { key: 'C', text: 'Menerima berkasnya dan menjanjikan dokumen selesai besok siang', score: 3 },
      { key: 'D', text: 'Mengarahkannya ke loket lain yang mungkin masih buka', score: 4 },
      { key: 'E', text: 'Menyampaikan bahwa jam layanan sudah tercantum di papan informasi', score: 1 },
    ],
    explanation:
      'Pelayanan publik yang baik berorientasi pada kebutuhan masyarakat. Selama masih dalam jam layanan, warga berhak dilayani hingga tuntas sesuai prosedur.',
  },
  {
    id: 'tkp-002',
    category: 'TKP',
    topic: 'Pelayanan Publik',
    text: 'Seorang warga marah dan berbicara dengan nada tinggi karena merasa antrean berjalan lambat. Anda akan ....',
    options: [
      { key: 'A', text: 'Membalas dengan tegas agar ia tidak mengganggu warga lain', score: 1 },
      { key: 'B', text: 'Membiarkannya sampai ia tenang sendiri', score: 2 },
      { key: 'C', text: 'Mendengarkan keluhannya dengan tenang, menjelaskan kondisi, dan mencari cara mempercepat layanan', score: 5 },
      { key: 'D', text: 'Memanggil petugas keamanan', score: 3 },
      { key: 'E', text: 'Meminta maaf dan menjelaskan bahwa petugas sedang terbatas', score: 4 },
    ],
    explanation:
      'Respons terbaik meredam emosi dengan empati, memberi penjelasan, dan menawarkan solusi nyata — bukan sekadar meminta maaf atau menghindar.',
  },
  {
    id: 'tkp-003',
    category: 'TKP',
    topic: 'Jejaring Kerja',
    text: 'Rekan dari divisi lain meminta bantuan data untuk laporannya, padahal Anda sedang mengerjakan tugas dengan tenggat dekat. Anda akan ....',
    options: [
      { key: 'A', text: 'Menolak karena itu bukan tanggung jawab Anda', score: 1 },
      { key: 'B', text: 'Menyepakati waktu penyerahan data setelah tugas Anda selesai, atau menunjukkan lokasi datanya', score: 5 },
      { key: 'C', text: 'Langsung membantu dan menunda tugas sendiri', score: 3 },
      { key: 'D', text: 'Memintanya meminta data kepada atasan', score: 2 },
      { key: 'E', text: 'Membantu sebisanya tanpa memastikan datanya lengkap', score: 4 },
    ],
    explanation:
      'Jejaring kerja yang sehat berarti tetap kooperatif sambil mengelola prioritas: menyepakati waktu atau memberi akses mandiri sehingga kedua pekerjaan tetap berjalan.',
  },
  {
    id: 'tkp-004',
    category: 'TKP',
    topic: 'Jejaring Kerja',
    text: 'Dalam proyek tim, ada anggota yang jarang berkontribusi sehingga pekerjaan menumpuk pada anggota lain. Sebagai ketua tim, Anda akan ....',
    options: [
      { key: 'A', text: 'Mengerjakan bagiannya sendiri agar proyek cepat selesai', score: 2 },
      { key: 'B', text: 'Melaporkannya kepada atasan', score: 3 },
      { key: 'C', text: 'Mengajaknya berbicara secara pribadi untuk mengetahui kendalanya dan menyepakati pembagian tugas', score: 5 },
      { key: 'D', text: 'Mengeluarkannya dari tim', score: 1 },
      { key: 'E', text: 'Menegurnya dalam rapat tim', score: 4 },
    ],
    explanation:
      'Pendekatan pribadi untuk memahami akar masalah lalu menyepakati solusi adalah langkah paling konstruktif sebelum eskalasi.',
  },
  {
    id: 'tkp-005',
    category: 'TKP',
    topic: 'Sosial Budaya',
    text: 'Anda ditempatkan di daerah dengan adat istiadat yang sangat berbeda dari daerah asal Anda. Sikap Anda adalah ....',
    options: [
      { key: 'A', text: 'Mempelajari adat setempat dan aktif berinteraksi dengan masyarakat', score: 5 },
      { key: 'B', text: 'Bergaul hanya dengan rekan sesama pendatang', score: 2 },
      { key: 'C', text: 'Mengikuti kegiatan adat bila diundang saja', score: 4 },
      { key: 'D', text: 'Mengajukan pindah tugas ke daerah asal', score: 1 },
      { key: 'E', text: 'Menjaga sikap tetapi membatasi interaksi agar tidak salah langkah', score: 3 },
    ],
    explanation:
      'Kemampuan beradaptasi dan menghargai keberagaman ditunjukkan dengan proaktif mempelajari budaya setempat dan membangun hubungan.',
  },
  {
    id: 'tkp-006',
    category: 'TKP',
    topic: 'Teknologi Informasi & Komunikasi',
    text: 'Kantor Anda mulai menerapkan aplikasi persuratan elektronik yang belum Anda kuasai. Anda akan ....',
    options: [
      { key: 'A', text: 'Tetap memakai cara manual sampai aplikasi benar-benar wajib', score: 1 },
      { key: 'B', text: 'Meminta rekan yang paham untuk mengerjakan bagian Anda', score: 2 },
      { key: 'C', text: 'Mempelajari panduan, mengikuti pelatihan, dan langsung mempraktikkannya', score: 5 },
      { key: 'D', text: 'Menunggu pelatihan resmi dari kantor', score: 3 },
      { key: 'E', text: 'Bertanya kepada rekan saat menemui kesulitan', score: 4 },
    ],
    explanation:
      'ASN dituntut adaptif terhadap teknologi. Inisiatif belajar mandiri dan mempraktikkannya menunjukkan sikap paling positif.',
  },
  {
    id: 'tkp-007',
    category: 'TKP',
    topic: 'Teknologi Informasi & Komunikasi',
    text: 'Rekan kerja meminta kata sandi akun sistem kepegawaian Anda karena akunnya terkunci dan ia harus segera mengunggah dokumen. Anda akan ....',
    options: [
      { key: 'A', text: 'Memberikan kata sandi karena ia rekan yang dapat dipercaya', score: 1 },
      { key: 'B', text: 'Membantunya menghubungi admin sistem untuk membuka akunnya', score: 5 },
      { key: 'C', text: 'Mengunggahkan dokumennya memakai akun Anda', score: 2 },
      { key: 'D', text: 'Menolak tanpa memberi solusi', score: 3 },
      { key: 'E', text: 'Menolak dan menyarankannya menghubungi admin', score: 4 },
    ],
    explanation:
      'Kata sandi bersifat pribadi dan tidak boleh dibagikan demi keamanan data. Sikap terbaik tetap menjaga keamanan sambil aktif membantu mencari solusi resmi.',
  },
  {
    id: 'tkp-008',
    category: 'TKP',
    topic: 'Profesionalisme',
    text: 'Atasan memberi tugas mendadak dengan tenggat hari ini, padahal Anda sedang menyelesaikan tugas lain yang juga penting. Anda akan ....',
    options: [
      { key: 'A', text: 'Menyampaikan kondisi tugas yang sedang dikerjakan dan meminta arahan prioritas', score: 5 },
      { key: 'B', text: 'Menerima tugas baru dan mengerjakan keduanya semampunya', score: 4 },
      { key: 'C', text: 'Menolak karena tugas lama belum selesai', score: 1 },
      { key: 'D', text: 'Menyerahkan tugas lama kepada rekan tanpa koordinasi', score: 2 },
      { key: 'E', text: 'Mengerjakan tugas baru dan menunda tugas lama tanpa memberi tahu', score: 3 },
    ],
    explanation:
      'Profesionalisme mencakup komunikasi yang transparan dan pengelolaan prioritas bersama atasan agar kualitas kedua pekerjaan terjaga.',
  },
  {
    id: 'tkp-009',
    category: 'TKP',
    topic: 'Profesionalisme',
    text: 'Anda menyadari ada kesalahan angka pada laporan yang sudah Anda kirim ke atasan kemarin. Anda akan ....',
    options: [
      { key: 'A', text: 'Diam saja karena belum ada yang menyadarinya', score: 1 },
      { key: 'B', text: 'Segera memberi tahu atasan dan mengirim laporan yang sudah diperbaiki', score: 5 },
      { key: 'C', text: 'Memperbaikinya hanya jika atasan menanyakan', score: 2 },
      { key: 'D', text: 'Memperbaiki laporan di arsip pribadi saja', score: 3 },
      { key: 'E', text: 'Menyampaikan perbaikan pada laporan periode berikutnya', score: 4 },
    ],
    explanation:
      'Integritas dan tanggung jawab berarti mengakui kesalahan dan segera memperbaikinya sebelum berdampak lebih jauh.',
  },
  {
    id: 'tkp-010',
    category: 'TKP',
    topic: 'Anti-Radikalisme',
    text: 'Di grup percakapan warga beredar pesan berantai yang mengajak menolak Pancasila sebagai dasar negara. Anda akan ....',
    options: [
      { key: 'A', text: 'Mengabaikannya karena bukan urusan Anda', score: 2 },
      { key: 'B', text: 'Meneruskannya ke grup lain agar orang waspada', score: 1 },
      { key: 'C', text: 'Keluar dari grup tersebut', score: 3 },
      { key: 'D', text: 'Mengingatkan anggota grup bahwa pesan itu bertentangan dengan dasar negara dan melaporkannya ke kanal resmi', score: 5 },
      { key: 'E', text: 'Menegur pengirim pesan secara pribadi', score: 4 },
    ],
    explanation:
      'Sikap anti-radikalisme ditunjukkan dengan menangkal penyebaran paham yang bertentangan dengan Pancasila secara bijak dan melaporkannya melalui kanal resmi pemerintah.',
  },
];
