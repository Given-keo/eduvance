# DECISIONS — EDuvance

Catatan keputusan teknis/produk yang belum ditetapkan eksplisit di dokumen sumber.
Format: konteks → opsi → keputusan → alasan → konsekuensi.

## D-01 — Target hosting: GitHub Pages (stateless)

- **Konteks:** User memilih GitHub Pages sebagai target hosting. `architecture.md` dan `implementation-plan.md` merancang Next.js App Router + Server Actions + Prisma.
- **Opsi:** (a) Next.js penuh di Vercel/Netlify, (b) SPA statis di GitHub Pages.
- **Keputusan:** SPA statis menggunakan Vite + React + TypeScript + Tailwind, di-build ke `dist/` dan di-publish ke GitHub Pages.
- **Alasan:** GitHub Pages tidak menjalankan Node/API/Server Actions. Memaksa Next.js penuh akan menghasilkan website yang tidak bisa di-deploy ke target yang dipilih.
- **Konsekuensi:** Logika domain (matching, permission, metrik) tetap dipisah di `src/lib/domain` dan diuji dengan Vitest. Mutasi demo dipersisten di `localStorage`. Untuk produksi berskala penuh, diperlukan deployment backend terpisah (Vercel/Netlify/Supabase Edge) — dicatat sebagai limitasi, bukan klaim selesai.

## D-02 — PostgREST/Supabase dan RLS

- **Konteks:** Hanya `sb_publishable_*` (anon/publishable) yang tersedia; key ini akan ikut ke browser.
- **Opsi:** (a) Matikan RLS agar anon bisa menulis, (b) RLS aktif + policy SELECT untuk katalog publik, write hanya untuk peran `authenticated`.
- **Keputusan:** **RLS aktif**. `supabase/schema.sql` membuat policy read-only untuk `anon` pada katalog dan policy owner-only untuk `authenticated`.
- **Alasan:** publishable key bukan rahasia. Tanpa RLS, siapa pun bisa mengubah/menghapus data.
- **Konsekuensi:** Mode demo memakai `localStorage` untuk mutasi agar alur tetap bisa dicoba tanpa akun Supabase. Koneksi Supabase dipakai untuk health check dan memuat katalog bila tabel tersedia.

## D-03 — Autentikasi pada demo statis

- **Konteks:** Supabase Auth butuh redirect URL, email template, dan user yang dibuat di project Supabase.
- **Opsi:** (a) Supabase Auth saja, (b) Login demo lokal + opsi Supabase Auth later.
- **Keputusan:** Login demo lokal (akun seed + register dengan hash password di `localStorage`) sebagai default, dengan guard role dan email verification yang disimulasikan sesuai alur PRD.
- **Alasan:** Menjamin tombol "coba demo" langsung berfungsi di GitHub Pages tanpa konfigurasi email.
- **Konsekuensi:** Password demo tidak boleh dipakai untuk akun nyata. Dokumentasi README harus menandai ini sebagai demo-only.

## D-04 — Basis data Prisma vs snapshot domain

- **Konteks:** `database.md` meminta Prisma + migration. Tidak ada service-role key untuk menjalankan migration dari lokal.
- **Opsi:** (a) Prisma client di bundle browser (tidak aman), (b) SQL schema untuk dijalankan di Supabase SQL Editor + tipe TypeScript yang mirror schema.
- **Keputusan:** Sediakan `supabase/schema.sql` + `supabase/catalog-read-patch.sql`, dan `src/lib/types.ts` sebagai mirror tipe. Prisma tidak dipakai di build statis. `supabase/seed.sql` menjadi no-op karena data referensi sudah ada di `schema.sql`.
- **Alasan:** Prisma binary/engine tidak dapat dijalankan aman dari browser dan tidak bisa migrate tanpa credential server.
- **Konsekuensi:** Perubahan schema harus sinkron antara `schema.sql` dan `types.ts` secara manual.

## D-08 — Schema Supabase canonical dari user

- **Konteks:** User menjalankan SQL sendiri di Supabase dengan model UUID + FK ke `auth.users`, trigger, dan policy berbasis fungsi. Schema ini berbeda dengan draft awal di repo (ID teks, tanpa trigger).
- **Opsi:** (a) Pertahankan draft repo, (b) jadikan SQL yang benar-benar berjalan sebagai sumber kebenaran.
- **Keputusan:** SQL yang dijalankan user disalin persis ke `supabase/schema.sql`; patch katalog anon dipisah ke `supabase/catalog-read-patch.sql`.
- **Alasan:** Mensinkronkan repo dengan database aktif mencegah migration/seed gagal (terutama `invalid input syntax for type uuid`).
- **Konsekuensi:** Tipe di `src/lib/types.ts` tetap memakai ID string karena data demo disimpan di `localStorage`. Jika aplikasi kelak beralih ke Supabase sebagai source of truth, mapper UUID ↔ string dan Supabase Auth harus ditambahkan; ini di luar cakupan build statis saat ini.

## D-05 — Form dan UI library

- **Konteks:** Dokumen menyebut React Hook Form, shadcn/ui, Sonner, Recharts, date-fns.
- **Opsi:** gunakan seluruhnya atau subset yang ringan.
- **Keputusan:** Tailwind + komponen UI lokal bergaya shadcn (CVA), Sonner untuk toast, Recharts untuk metrik, date-fns untuk format tanggal. React Hook Form tidak dipakai; wizard dikelola dengan state React + validasi Zod di boundary submit.
- **Alasan:** Mengurangi ukuran bundle SPA dan kompleksitas tanpa menghilangkan kapabilitas fungsional.
- **Konsekuensi:** Validasi tetap server-style (Zod) sebelum mutasi, tetapi dijalankan di browser karena tidak ada server.

## D-06 — Routing GitHub Pages

- **Konteks:** GitHub Pages mengembalikan 404 untuk deep link SPA.
- **Opsi:** HashRouter atau BrowserRouter + `404.html` fallback.
- **Keputusan:** BrowserRouter + `public/404.html` yang menyimpan path lalu redirect ke `index.html`; `index.html` memulihkan path.
- **Alasan:** URL tetap bersih (`/projects/...`) dan bisa di-share.
- **Konsekuensi:** Perlu `VITE_BASE_PATH=/<nama-repo>` saat build untuk GitHub Pages.

## D-07 — Asumsi jendela waktu proyek untuk matching

- **Konteks:** Data proyek PRD tidak memiliki field jadwal rapat eksplisit, sedangkan komponen `availabilityFit` pada bobot matching (0.25) membutuhkan rentang waktu.
- **Opsi:** (a) Minta organizer mengisi jendela waktu di form proyek, (b) asumsi default tetap untuk demo.
- **Keputusan:** Asumsi default `18:00–21:00 Asia/Jakarta` (`DEFAULT_PROJECT_WINDOW` di `src/lib/domain/matching.ts`) untuk seluruh proyek demo.
- **Alasan:** Menjaga alur matching dapat dihitung dan diuji tanpa menambah field yang tidak ada di spesifikasi.
- **Konsekuensi:** Jika produksi menambahkan `schedule`/`meeting_window` pada tabel `projects`, fungsi `scoreProject` perlu menerima nilai tersebut sebagai pengganti default.

## D-09 — Perluasan aplikasi yang sudah ada

- **Konteks:** User meminta tampilan bergaya Glints dan modul belajar bergaya Dicoding tanpa mengganti aplikasi yang sudah berjalan.
- **Opsi:** (a) Bangun ulang dari nol, (b) perluas struktur Vite + React + TS yang sudah ada.
- **Keputusan:** Perluas EDuvance yang ada: tambah rute publik, domain learning/forum, dan komponen baru; pertahankan matching, workspace, portfolio, i18n, dan tema yang sudah diuji.
- **Alasan:** Menghindari regresi pada alur yang sudah lolos 48 test dan menjaga biaya perubahan tetap rendah.
- **Konsekuensi:** Model data lama dimigrasi otomatis dari `localStorage` saat dibuka (`learningTracks`, `learningModules`, `learningProgress`, `forumCategories`, `forumThreads`, `forumReplies`).

## D-10 — Jelajahi dulu, login saat ada aksi

- **Konteks:** User eksplisit meminta pengunjung melihat isi website terlebih dahulu; login hanya diminta saat hendak mengakses aksi terlindungi.
- **Opsi:** (a) Gate seluruh aplikasi dengan login, (b) halaman publik bebas dibaca, aksi tulis yang meminta login.
- **Keputusan:** Rute `/explore/projects`, `/explore/learn`, dan `/explore/forum` (beserta detailnya) terbuka untuk tamu. Aksi seperti mengajukan diri, menyimpan progres, berdiskusi, dan membalas mengarahkan ke `/login?redirect=<tujuan>`.
- **Alasan:** Sesuai arahan user dan menurunkan friksi sebelum pengunjung melihat nilai produk.
- **Konsekuensi:** `RequireAuth` ikut meneruskan `location` ke halaman login, jadi tujuan yang dimaksud tidak hilang setelah login.

## D-11 — Modul belajar berurutan ala Dicoding

- **Konteks:** User meminta empat hal: urutan berurutan, progres + tanda selesai, kuis per modul, dan kaitan ke proyek.
- **Opsi:** (a) Video/kursus penuh dengan backend, (b) modul baca singkat + kuis di browser dengan skill grant.
- **Keputusan:** 3 jalur belajar berisi modul berurutan. Modul berikutnya hanya terbuka setelah modul sebelumnya selesai; kuis minimal **70%**; lulus menambah `UserSkill` bersumber `LEARNING` dan `recomputeMatching` langsung dijalankan.
- **Alasan:** Dapat didemo penuh di GitHub Pages tanpa backend, sekaligus membuktikan kaitan belajar → proyek lewat skor rekomendasi.
- **Konsekuensi:** Progres per user disimpan di `localStorage`. Tamu boleh membaca materi tetapi tidak bisa menyimpan progres; tombol kuis mengarahkan ke login.

## D-12 — Cakupan dan penyimpanan forum

- **Konteks:** User meminta area kolaborasi bergaya Glints; cakupan forum belum ditentukan eksplisit.
- **Opsi:** (a) hanya thread per proyek, (b) forum umum per topik + thread yang bisa ditautkan ke proyek.
- **Keputusan:** Forum memakai kategori umum (Ngobrol Umum, Jalur Karier, Desain & Produk, Engineering & Data). Thread boleh memiliki `projectId` opsional sehingga diskusi proyek tampil juga di halaman detail proyek. Semua data forum disimpan di `localStorage` demo.
- **Alasan:** Memberi tempat bertanya sebelum proyek dimulai, tanpa menggantikan workspace proyek yang sudah ada.
- **Konsekuensi:** Tamu bisa membaca thread dan balasan; membuat thread, membalas, dan menyukai balasan memerlukan login. Jika forum kelak dipindah ke Supabase, tabel baru dan policy RLS owner-only harus ditambahkan ke `schema.sql`.

## D-13 — Sistem desain utilitarian beraksen biru

- **Konteks:** User menolak kesan "AI-generated": gradien ungu/biru neon, glassmorphism, shadow tebal, ilustrasi 3D generik, dan hero kosong dengan teks tengah. User juga eksplisit memilih palet **biru**, bukan hijau.
- **Opsi:** (a) perbarui token tanpa menyusun ulang halaman, (b) romul halaman kunci + normalisasi token global ke gaya produk utilitarian.
- **Keputusan:** Token warna di `src/index.css` memakai biru solid `#0070F3`, latar `#F5F6F8`, kartu putih, border netral `#E5E7EB`, teks `#111827`/`#4B5563`/`#9CA3AF`, font Inter, radius 4–8px, tanpa gradien/blur/shadow tebal. Landing page menampilkan search + daftar proyek nyata di atas fold; eksplorasi proyek/forum/belajar memakai grid sidebar 25% + konten 75%.
- **Alasan:** Menyesuaikan referensi Glints: kepadatan informasi, struktur kartu rapat, border tipis, dan hierarki teks yang jelas. Aksen biru tunggal memudahkan fokus pada aksi.
- **Konsekuensi:** Seluruh `rounded-xl/2xl`, `shadow-*`, `backdrop-blur*`, `blur-3xl`, dan warna hijau di komponen dihapus/digantikan. `Badge` tetap memakai `rounded` kecil, Progress/Avatar tetap melingkar karena bersifat metadata, bukan pill CTA.
