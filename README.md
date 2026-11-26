# EDuvance

Platform kolaborasi proyek kampus berbasis web: jelajahi proyek tanpa login, belajar lewat modul berurutan + kuis yang terhubung ke rekomendasi proyek, berdiskusi di forum, lalu assessment mahasiswa, rekomendasi proyek dan tim berbasis aturan, pengajuan anggota, workspace tugas + bukti kontribusi, portfolio publik, notifikasi, dan metrik admin. Tersedia dalam **Bahasa Indonesia** dan **English**, dengan tema **terang** dan **gelap**.

Aplikasi ini adalah **SPA statis (Vite + React + TypeScript)** yang bisa di-deploy langsung ke **GitHub Pages** tanpa server. Logika domain (matching, permission, metrik, validasi) sengaja dipisah dari UI dan diuji-unit dengan Vitest.

Tampilan memakai sistem desain utilitarian beraksen **biru solid `#0070F3`**: latar abu-abu terang, kartu putih dengan border 1px, Inter, radius 4–8px, ikon 16px, dan tidak ada gradien/glassmorphism/shadow tebal. Landing langsung menampilkan pencarian dan daftar proyek; halaman eksplorasi memakai sidebar filter 25% + daftar konten 75%. Detail keputusan ada di `DECISIONS.md` (D-13).

---

## 1. Menjalankan secara lokal

Butuh Node.js 20+ (dikembangkan dengan Node 22).

```bash
npm install
cp .env.example .env
npm run dev
```

Buka `http://localhost:5173`. Mode default adalah **demo**: seluruh data seed disimpan di `localStorage` browser, sehingga semua alur bisa dicoba tanpa backend.

Perintah lain:

```bash
npm run typecheck   # TypeScript (app + config)
npm test            # Vitest (unit tests)
npm run lint        # ESLint
npm run build       # output ke dist/
npm run preview     # pratinjau build produksi
```

### Akun demo

| Peran | Email | Password |
| --- | --- | --- |
| Mahasiswa | `rani@eduvance.ac.id` | `demo123` |
| Organizer | `organizer@eduvance.ac.id` | `demo123` |
| Admin | `admin@eduvance.ac.id` | `demo123` |

Token verifikasi email demo muncul di halaman **Notifikasi** setelah registrasi / *resend*. Password di atas **hanya untuk demo** — jangan dipakai untuk akun nyata.

Tombol cepat *switch demo* juga tersedia di header saat sudah login.

### Jelajahi tanpa login

Pengunjung bisa langsung membaca konten sebelum memutuskan untuk masuk:

| Rute | Isi |
| --- | --- |
| `/explore/projects` | Daftar proyek dengan pencarian, filter skill, dan filter status |
| `/explore/projects/:id` | Detail proyek, peran yang dibutuhkan, dan diskusi terkait |
| `/explore/learn` | Jalur belajar (product design, React, data storytelling) |
| `/explore/learn/:trackId` | Modul berurutan, materi, kuis, dan progress bar |
| `/explore/forum` | Forum berdasarkan kategori + daftar diskusi |
| `/explore/forum/:threadId` | Detail diskusi dan balasan |

Login hanya diminta saat pengguna melakukan aksi terlindungi (mengajukan diri, menyimpan progres/kuis, membuat thread, membalas, menyukai). Halaman login menerima `?redirect=<tujuan>` dan akan kembali ke tujuan tersebut setelah login berhasil.

---

## 2. Variabel lingkungan

Salin `.env.example` ke `.env`:

| Variabel | Fungsi |
| --- | --- |
| `VITE_SUPABASE_URL` | URL project Supabase (tanpa trailing slash pada akhirnya juga aman) |
| `VITE_SUPABASE_ANON_KEY` | Publishable/anon key. Boleh ikut ke bundle, **RLS wajib aktif** |
| `VITE_BASE_PATH` | Base path saat deploy ke GitHub Pages, mis. `/eduvance`. Kosongkan untuk lokal |
| `VITE_DATA_MODE` | `demo` (default) atau `supabase` |

> **Jangan pernah** memasukkan service-role key ke variabel `VITE_*`. Variabel tersebut dikirim ke browser dan dapat dibaca siapa pun.

Koneksi Supabase saat ini dipakai untuk **health check dan pembacaan katalog** (`skills`, `career_interests`). Mutasi demo tetap tersimpan di `localStorage` karena GitHub Pages tidak menyediakan runtime server.

---

## 3. Menyiapkan Supabase

1. Buka Supabase Dashboard → project yang diberikan → **SQL Editor**.
2. Jalankan isi [`supabase/schema.sql`](supabase/schema.sql) — ini adalah **schema canonical** yang sudah dijalankan di project Anda. Skrip ini:
   - membuat enum dan tabel dengan **UUID primary key**; `public.users` terhubung ke `auth.users` lewat trigger `auth_user_sync`;
   - **mengaktifkan Row Level Security pada semua tabel** dengan policy `authenticated` berbasis peran (`is_admin`, `is_verified_user`, `is_project_organizer`, `can_access_project`, dll.);
   - membuat trigger integritas relasi proyek/role/tugas dan transisi `join_requests`;
   - membuat storage bucket privat `evidence` beserta policy `storage.objects`;
   - mengisi 15 `career_interests` dan 40 `skills` di bagian akhir (UPSERT berdasarkan `slug`, aman dijalankan ulang).
3. **(Direkomendasikan)** Jalankan [`supabase/catalog-read-patch.sql`](supabase/catalog-read-patch.sql). Tanpa patch ini, anon hanya melihat skill yang terpasang pada proyek non-DRAFT dan sama sekali tidak bisa membaca `career_interests`, sehingga health check mengembalikan `[]` pada project yang masih kosong. Patch hanya menambah policy `SELECT` untuk katalog — **RLS tetap aktif**, anon tetap tidak bisa menulis.
4. [`supabase/seed.sql`](supabase/seed.sql) sekarang sengaja menjadi **no-op** untuk kompatibilitas. Versi lama memakai ID teks seperti `sk_react` dan akan gagal (`invalid input syntax for type uuid`) pada schema UUID ini. Data referensi sudah ada di `schema.sql`.
5. Cek dari browser/REST:

   ```bash
   curl "https://<project>.supabase.co/rest/v1/skills?select=id,slug,name&limit=3" \
     -H "apikey: <publishable-key>" \
     -H "Authorization: Bearer <publishable-key>"
   ```

   - `200` + `[]` → tabel dan RLS sudah benar, tapi patch katalog belum dijalankan.
   - `200` + 3 baris → katalog publik siap dibaca aplikasi.

> **Catatan pemetaan data:** katalog Supabase memakai slug yang sedikit berbeda dari katalog demo lokal di `src/lib/constants.ts` (mis. Supabase `design-systems` vs demo `design-system`, `ui-ux-design` vs demo `product-designer`). Karena aplikasi GitHub Pages berjalan dalam mode demo (`localStorage`), perbedaan ini tidak memengaruhi alur. Jika kelak katalog Supabase dipakai sebagai sumber matching, slug perlu diselaraskan.

### Mengapa RLS tetap aktif?

Key `sb_publishable_*` **bukan rahasia** — ia ikut terkirim ke browser. Jika RLS dimatikan, siapa pun dapat menulis atau menghapus data hanya dengan key tersebut. Karena itu schema memilih policy read-only untuk `anon`, sedangkan tulis hanya untuk pengguna `authenticated` yang merupakan pemilik data. Mode demo tidak menimpa pengaturan ini; ia bekerja sepenuhnya di `localStorage`.

---

## 4. Deploy ke GitHub Pages

### Otomatis (GitHub Actions)

1. Push repository ke GitHub.
2. Buat Secrets di **Settings → Secrets and variables → Actions → New repository secret** (opsional; aplikasi tetap berjalan dalam mode demo tanpa ini):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Buka **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Workflow [`deploy.yml`](.github/workflows/deploy.yml) akan build dan deploy setiap push ke `main`. Base path diambil otomatis dari nama repository (`/<nama-repo>`).

### Manual

```bash
# dari root repository, ganti eduvance dengan nama repo Anda
$env:VITE_BASE_PATH='/eduvance'   # PowerShell
# VITE_BASE_PATH=/eduvance  # macOS/Linux
npm ci
npm run build
```

Lalu upload folder `dist/` sebagai artifact Pages, atau push `dist/` ke branch `gh-pages`.

### Deep link

`public/404.html` menyimpan URL yang diminta lalu mengarahkan ke `index.html`; `index.html` memulihkan URL sebelum React Router membacanya. Saat build, base path disuntikkan ke `404.html` secara otomatis. Pastikan `VITE_BASE_PATH` sesuai dengan nama repository — jika tidak, deep link seperti `/p/<slug>` akan 404.

URL publik yang dihasilkan aplikasi:

- Portfolio: `https://<user>.github.io/<repo>/p/<slug>`
- Proyek: `https://<user>.github.io/<repo>/p/projects/<slug>`
- Jelajahi (publik): `https://<user>.github.io/<repo>/explore/projects`, `/explore/learn`, `/explore/forum`

---

## 5. Arsitektur singkat

```
src/
  components/layout/   AppShell, PublicShell (header, sidebar, tema, bahasa)
  components/ui/       Komponen UI lokal bergaya shadcn
  lib/data/            Seed demo, localStorage store, klien Supabase (read-only),
                       seed learning + forum
  lib/domain/          matching, permissions, metrics, validators, learning (murni)
  lib/i18n.tsx         Kamus ID/EN
  lib/theme.tsx        Terang/gelap + preferensi sistem
  pages/               Landing (browse-first), explore (projects/learn/forum),
                       auth, onboarding, dashboard, projects, teams, workspace,
                       portfolio, notifications, admin, public pages
  tests/               Vitest unit tests + fixtures (termasuk guest/gating)
supabase/              schema.sql + seed.sql
```

Bobot rekomendasi mengikuti spesifikasi sumber persis:

- **Proyek** = 0.35 skill + 0.25 interest + 0.25 availability + 0.15 role fit
- **Tim** = 0.40 complementary skill + 0.30 availability overlap + 0.20 role need + 0.10 communication match

Keputusan teknis dan asumsi produk yang tidak ada di dokumen sumber tercatat di [`DECISIONS.md`](DECISIONS.md).

---

## 6. Batasan yang disengaja

- Tidak ada backend/server action di bundle GitHub Pages. Untuk produksi multi-user penuh diperlukan backend terpisah (Supabase Edge Functions / Vercel / Netlify) dan Supabase Auth.
- Autentikasi demo memakai hash password sederhana di browser. Ini **tidak aman** untuk akun nyata.
- File bukti (`FILE`) disimpan sebagai referensi lokal (`local://...`), bukan diunggah ke Supabase Storage. Bucket `evidence` sudah disiapkan untuk implementasi upload berikutnya.
- Metrik admin dihitung dari data yang tersedia di browser (`MetricEvent` + tabel domain), bukan dari data warehouse terpisah.
- Progres belajar, kuis, thread, dan balasan forum juga berada di `localStorage` per browser. Tidak tersinkron antar perangkat sampai backend multi-user ditambahkan.
- Forum memakai kategori umum dan thread opsional yang terhubung ke proyek; workspace tugas tetap menjadi tempat koordinasi produksi proyek.

---

## 7. Sumber dokumen

Spesifikasi produk dan teknis ada di folder `agents/`: `prd.md`, `architecture.md`, `database.md`, `implementation-plan.md`, dan `prompt.md`.
