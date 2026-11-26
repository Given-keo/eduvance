import type { ForumCategory, ForumReply, ForumThread, LocalizedText } from '../types'

const t = (id: string, en: string): LocalizedText => ({ id, en })
const at = (days: number) => new Date(Date.now() + days * 86400000).toISOString()

export const FORUM_CATEGORIES: ForumCategory[] = [
  {
    id: 'fc_general',
    name: t('Ngobrol Umum', 'General Chat'),
    description: t('Perkenalan, pertanyaan, dan info kampus.', 'Introductions, questions, and campus news.'),
  },
  {
    id: 'fc_career',
    name: t('Jalur Karier', 'Career Paths'),
    description: t('Diskusi peran, portofolio, dan persiapan kerja.', 'Discuss roles, portfolios, and job readiness.'),
  },
  {
    id: 'fc_design',
    name: t('Desain & Produk', 'Design & Product'),
    description: t('UI/UX, riset, dan masukan desain.', 'UI/UX, research, and design feedback.'),
  },
  {
    id: 'fc_engineering',
    name: t('Engineering & Data', 'Engineering & Data'),
    description: t('React, API, SQL, dan debugging bareng.', 'React, APIs, SQL, and debugging together.'),
  },
]

export const FORUM_THREADS: ForumThread[] = [
  {
    id: 'ft_1', categoryId: 'fc_general', authorId: 'u_rani', title: 'Perkenalan: saya Rani, mau belajar desain sambil nyambung ke proyek',
    body: 'Halo semua! Saya semester 5 dan lagi fokus di UI/UX. Rencananya ikut modul Dasar Product Design dulu, lalu melamar ke proyek yang butuh riset pengguna. Kalau ada yang sudah pernah ikut Kampus Connect, boleh cerita pengalamannya?',
    tags: ['perkenalan', 'desain'], createdAt: at(-6), pinned: true,
  },
  {
    id: 'ft_2', categoryId: 'fc_general', projectId: 'p_campus', authorId: 'u_dimas', title: 'Kampus Connect butuh frontend lagi?',
    body: 'Saya lihat role Frontend Developer masih ada 2 slot. Saya sudah menyelesaikan modul Frontend React Kolaboratif dan ingin tahu apakah skill dari modul itu dihitung saat melamar.',
    tags: ['kampus-connect', 'frontend'], createdAt: at(-4),
  },
  {
    id: 'ft_3', categoryId: 'fc_career', authorId: 'u_nadia', title: 'Portofolio tanpa pengalaman magang, mulai dari mana?',
    body: 'Saya baru mau mulai. Apakah lebih baik pakai hasil tugas kelas atau menunggu dapat proyek dulu? Butuh contoh struktur yang rapi supaya rekruter tidak bingung.',
    tags: ['portofolio', 'karier'], createdAt: at(-5),
  },
  {
    id: 'ft_4', categoryId: 'fc_career', authorId: 'u_farhan', title: 'Tips memilih peran: frontend, backend, atau data?',
    body: 'Saya suka ketiganya tapi harus pilih fokus. Kriteria apa yang kalian pakai waktu menentukan jalur pertama?',
    tags: ['karier', 'peran'], createdAt: at(-3),
  },
  {
    id: 'ft_5', categoryId: 'fc_design', authorId: 'u_rani', title: 'Share: checklist riset pengguna 30 menit',
    body: 'Ringkasan dari modul Riset Pengguna Ringan: (1) tulis 3 pertanyaan terbuka, (2) wawancara 3 mahasiswa, (3) kelompokkan jawaban yang berulang, (4) ubah pola menjadi 1 masalah yang jelas. Ini cukup untuk mulai wireframe.',
    tags: ['riset', 'checklist'], createdAt: at(-2),
  },
  {
    id: 'ft_6', categoryId: 'fc_design', projectId: 'p_design', authorId: 'u_nadia', title: 'Masukan warna untuk Brand Refresh UKM',
    body: 'Saya coba dua arah: biru kampus yang lebih cerah vs hijau daun yang lebih tenang. Kalau ada yang mau lihat mockup-nya, saya share di thread ini ya.',
    tags: ['brand-refresh', 'feedback'], createdAt: at(-2),
  },
  {
    id: 'ft_7', categoryId: 'fc_engineering', authorId: 'u_dimas', title: 'Error umum saat menghubungkan UI ke API',
    body: 'Kebanyakan bug yang saya temui bukan di fetch-nya, tapi lupa menampilkan kondisi loading dan error. Sekarang saya selalu siapkan tiga tampilan sebelum menyambung data.',
    tags: ['api', 'frontend'], createdAt: at(-1),
  },
  {
    id: 'ft_8', categoryId: 'fc_engineering', projectId: 'p_data', authorId: 'u_farhan', title: 'Smart Campus Insight: sumber data apa yang kalian pakai?',
    body: 'Selain data aktivitas kampus, ada yang punya referensi dataset publik yang relevan? Saya butuh variabel untuk membandingkan partisipasi antar fakultas.',
    tags: ['data', 'dataset'], createdAt: at(-1),
  },
]

export const FORUM_REPLIES: ForumReply[] = [
  { id: 'fr_1', threadId: 'ft_1', authorId: 'u_dimas', body: 'Halo Rani! Saya ikut Kampus Connect. Bagian yang paling sering salah bukan desain, tapi alur pendaftaran yang belum jelas. Risetmu sangat membantu.', likes: ['u_rani'], createdAt: at(-5) },
  { id: 'fr_2', threadId: 'ft_1', authorId: 'u_nadia', body: 'Saya juga mau ikut modulnya bareng. Bisa bikin grup belajar kecil?', likes: [], createdAt: at(-5) },
  { id: 'fr_3', threadId: 'ft_2', authorId: 'u_rani', body: 'Sejauh ini skill dari modul masuk ke profil setelah kuis lulus, jadi harusnya dihitung saat matching. Tentu tetap organizer yang review ya.', likes: ['u_dimas'], createdAt: at(-3) },
  { id: 'fr_4', threadId: 'ft_2', authorId: 'u_dimas', body: 'Siap, saya coba lamar setelah modul ketiga selesai.', likes: [], createdAt: at(-3) },
  { id: 'fr_5', threadId: 'ft_3', authorId: 'u_farhan', body: 'Tugas kelas juga valid kalau kamu jelaskan masalahnya, peranmu, dan hasilnya. Saya pakai format: konteks → tindakan → dampak.', likes: ['u_nadia'], createdAt: at(-4) },
  { id: 'fr_6', threadId: 'ft_4', authorId: 'u_nadia', body: 'Saya mulai dari yang paling sering dipakai di proyek kampus: frontend. Setelah itu baru data supaya bisa membaca dampaknya.', likes: [], createdAt: at(-2) },
  { id: 'fr_7', threadId: 'ft_5', authorId: 'u_farhan', body: 'Checklist ini dipakai tim saya waktu audit identitas visual. Terima kasih!', likes: ['u_rani'], createdAt: at(-2) },
  { id: 'fr_8', threadId: 'ft_6', authorId: 'u_rani', body: 'Suara saya untuk hijau daun. Lebih beda dari biru kampus yang sudah dipakai di mana-mana.', likes: ['u_nadia'], createdAt: at(-1) },
  { id: 'fr_9', threadId: 'ft_7', authorId: 'u_farhan', body: '+1. Empty state juga sering lupa. Padahal itu yang dilihat pengguna pertama kali.', likes: [], createdAt: at(-1) },
  { id: 'fr_10', threadId: 'ft_8', authorId: 'u_nadia', body: 'Coba data open journal sistem informasi kampus. Saya pernah pakai untuk benchmark.', likes: ['u_farhan'], createdAt: at(0) },
]
