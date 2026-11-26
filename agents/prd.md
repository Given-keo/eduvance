# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## 1. Ringkasan produk

EDuvance adalah platform web berbasis kampus yang membantu mahasiswa mengembangkan keterampilan dan pengalaman melalui proyek kolaboratif. Platform memetakan minat karier, skill, ketersediaan waktu, dan preferensi komunikasi mahasiswa, lalu memberikan rekomendasi proyek serta skill. Mahasiswa dapat membuat proyek, mengajukan diri ke suatu role, bekerja dalam tim, mencatat evidence, dan menerbitkan portfolio publik.

Organizer dan admin mengelola proyek, komunitas, join request, serta metrik penggunaan dan hasil proyek.

## 2. Masalah yang ingin diselesaikan

- Mahasiswa membutuhkan cara untuk menemukan proyek yang sesuai dengan minat, skill, dan waktu mereka.
- Pemilik proyek membutuhkan cara untuk menemukan anggota dengan skill dan ketersediaan yang sesuai.
- Kontribusi mahasiswa dalam proyek perlu dikelola dan dibuktikan melalui task serta evidence.
- Mahasiswa membutuhkan hasil kerja yang dapat dikurasi menjadi portfolio publik.
- Organizer/admin membutuhkan visibilitas terhadap aktivitas proyek dan outcome program.

## 3. Tujuan produk

1. Membantu mahasiswa menyelesaikan assessment profil dan skill.
2. Memberikan rekomendasi proyek yang relevan dan dapat dijelaskan.
3. Memungkinkan mahasiswa bergabung ke proyek melalui proses join request yang terkontrol.
4. Menyediakan workspace sederhana untuk task dan evidence.
5. Mengubah hasil proyek menjadi portfolio publik.
6. Menyediakan metrik untuk memantau aktivitas, partisipasi, dan outcome proyek.

## 4. Pengguna dan peran

### 4.1 Student

Mahasiswa yang mendaftar dengan email kampus, mengisi assessment, mencari proyek, mengajukan diri ke role, menjadi anggota tim, mengerjakan task, menambahkan evidence, dan menerbitkan portfolio.

### 4.2 Organizer

Pengguna yang membuat/mengelola proyek atau komunitas, menentukan role dan skill yang dibutuhkan, meninjau join request, serta melihat metrik yang menjadi kewenangannya.

### 4.3 Admin

Pengguna dengan hak administrasi platform. Dapat mengelola data/aktivitas sesuai kebijakan admin, memantau proyek/komunitas, dan melihat metrik platform.

Catatan: batas rinci antara hak ORGANIZER dan ADMIN perlu dikonfirmasi pada `open-decisions.md`. Pemilik proyek juga dapat berupa mahasiswa sesuai alur sumber.

## 5. Scope MVP

### 5.1 Termasuk MVP

- Register, login, logout, verifikasi email kampus, resend verification.
- Onboarding assessment 3–4 langkah.
- Profil mahasiswa, minat karier, skill, level skill, availability, preferensi komunikasi, bio.
- Rule-based recommendation engine untuk project dan team matching.
- Dashboard dengan maksimal 5 rekomendasi proyek teratas dan 3 rekomendasi skill teratas.
- Explore/discovery proyek dengan filter.
- Detail proyek, role, skill requirement, alasan match, organizer, dan tim.
- Simpan proyek sebagai event metrik; koleksi bookmark persisten belum ditentukan.
- Create/edit/publish project dan role.
- Join request, review approve/reject, notifikasi, Team dan TeamMember.
- Workspace dengan task board status TODO, IN_PROGRESS, BLOCKED, DONE.
- Assignment task dan evidence dalam bentuk link, file, atau teks.
- Portfolio draft dan publikasi dengan public URL/slug.
- Organizer/admin untuk proyek, komunitas, join request, dan metrik.
- Seed data demo dan automated tests.

### 5.2 Belum ditetapkan sebagai MVP

- Chat real-time atau video conference internal.
- Direct messaging.
- Bookmark/favorite proyek sebagai daftar yang dapat dibuka kembali.
- Payment, subscription, gamification, ranking publik, dan fitur sosial lain.
- Integrasi kalender eksternal.
- Mobile native app.

Alur sumber menggambarkan “Diskusi Tim”, tetapi tidak menyediakan model pesan, API, atau requirement perilaku. Jangan membangun sistem chat penuh tanpa keputusan produk.

## 6. Alur pengguna utama

### 6.1 Registrasi dan verifikasi

1. Pengguna membuat akun dengan email kampus.
2. Sistem memvalidasi domain email berdasarkan `.ac.id` atau allowlist kampus pilot.
3. Pengguna melakukan verifikasi email.
4. Jika token kedaluwarsa, pengguna dapat meminta pengiriman ulang.
5. Setelah berhasil diverifikasi, pengguna diarahkan ke onboarding assessment.

### 6.2 Onboarding assessment

Form bertahap 3–4 langkah:

1. Pilih minat karier (multi-select, maksimum 3, dengan bobot prioritas).
2. Pilih skill dan level dari taxonomy skill.
3. Isi availability menggunakan grid hari × jam.
4. Isi preferensi komunikasi dan bio singkat.

Saat submit, buat Assessment dan child records; sinkronkan UserSkill dari assessment; lalu hitung ulang matching.

### 6.3 Dashboard dan discovery

1. Dashboard menampilkan rekomendasi skill dan top 5 project.
2. Mahasiswa dapat membuka detail project dan melihat alasan matching.
3. Mahasiswa dapat menggunakan filter status, komunitas, durasi, role, dan skill.
4. Saat detail project dibuka, catat `PROJECT_VIEW`.
5. Saat tombol simpan digunakan, catat `PROJECT_SAVE`.

### 6.4 Membuat proyek

1. Pemilik/organizer membuat draft project.
2. Isi title, summary, brief, tanggal jika ada, batas anggota, komunitas opsional.
3. Tambah role, jumlah slot, deskripsi, serta skill yang dibutuhkan dan bobotnya.
4. Publish project sehingga status menjadi OPEN.

### 6.5 Mengajukan diri dan membentuk tim

1. Mahasiswa memilih role dan mengirim pesan opsional.
2. Sistem membuat JoinRequest status PENDING dan mencatat `JOIN_REQUEST`.
3. Organizer/owner menerima notifikasi.
4. Organizer/owner approve atau reject.
5. Jika approve dan kapasitas masih tersedia, sistem membuat TeamMember pada team yang sah dan mencatat `TEAM_JOINED`.
6. Pengguna memperoleh notifikasi serta akses workspace sesuai haknya.

### 6.6 Workspace dan evidence

1. Anggota tim melihat task board.
2. Anggota yang berhak membuat/mengubah task dan menetapkan assignee.
3. Task bergerak di antara TODO, IN_PROGRESS, BLOCKED, dan DONE sesuai aturan state.
4. Saat task selesai, catat `TASK_COMPLETED`.
5. Anggota menambahkan evidence berupa link, file, atau teks.
6. Sistem mencatat `EVIDENCE_ADDED`.

### 6.7 Portfolio

1. Pengguna memilih task/evidence yang relevan.
2. Pengguna mengisi judul dan deskripsi kontribusi individu.
3. Entry disimpan sebagai draft.
4. Pengguna publish; sistem membuat publicSlug dan mencatat `PORTFOLIO_PUBLISHED`.
5. Halaman publik bersifat read-only dan hanya menampilkan entry yang telah dipublikasikan.

## 7. Functional requirements

### FR-01 — Authentication & campus verification

- Sistem menyediakan register/login/logout.
- Email kampus harus lolos pemeriksaan domain.
- Sistem mengirim link verifikasi dengan token dan masa berlaku 24 jam.
- Pengguna dapat meminta resend untuk token expired.
- Email yang sudah terdaftar diarahkan ke login.
- Domain tidak diizinkan menghasilkan pesan yang jelas.
- Halaman app yang memerlukan akun harus menolak pengguna yang belum login; area tertentu juga membutuhkan email verified.

Acceptance criteria:
- Akun dengan domain allowlist dapat mendaftar.
- Akun dengan domain di luar allowlist ditolak dengan pesan yang jelas.
- Token valid hanya dapat diverifikasi sekali dan sebelum expired.
- Token expired tidak dapat memverifikasi akun.
- Pengguna belum verified tidak dapat masuk ke fitur yang dilindungi.

### FR-02 — Student profile

- Simpan nama lengkap, kampus, jurusan, semester, bio opsional, avatar URL opsional, dan preferensi komunikasi.
- Semester pilot dibatasi pada 3–6 sesuai rancangan awal; jika batas ini hanya berlaku saat pilot, jadikan konfigurasi.

Acceptance criteria:
- Profil tersimpan dan dapat diedit.
- Data milik mahasiswa lain tidak dapat diedit oleh student yang tidak berwenang.

### FR-03 — Assessment

- Simpan versi assessment dan waktu submit.
- Maksimal 3 career interests, masing-masing memiliki weight 1–5.
- Skill dipilih dari taxonomy dan memiliki level.
- Availability disimpan per hari dengan startMinute/endMinute dan timezone.
- Preferensi komunikasi dan bio dikumpulkan.
- Submit membuat parent assessment serta child records.
- Update assessment memperbarui/sinkronkan UserSkill sesuai kebijakan source.

Acceptance criteria:
- Tidak ada duplikasi interest atau skill dalam satu assessment.
- Availability tervalidasi dan dapat dipakai oleh matching engine.
- Riwayat assessment dapat dibedakan berdasarkan version/submittedAt.

### FR-04 — Skill taxonomy

- Seed 30–50 skill umum dengan kategori seperti design, engineering, data, communication.
- Seed 10–15 career interests.
- Slug setiap skill/interest unik.
- Admin dapat mengelola taxonomy jika fitur administrasi ini diaktifkan.

Acceptance criteria:
- Form hanya menampilkan item aktif/tersedia dari taxonomy.
- Skill yang telah digunakan tidak dihapus secara destruktif tanpa kebijakan migrasi.

### FR-05 — Project discovery

- Dashboard menampilkan top 5 project rekomendasi dan top 3 rekomendasi skill.
- Filter project: status, komunitas, durasi, role, skill.
- Detail menampilkan brief, role, skill, organizer, anggota yang sudah ada, dan match reasons.
- Catat event view dan save.

Acceptance criteria:
- Filter dapat dikombinasikan.
- Hanya project yang sesuai visibility/status yang dapat ditemukan.
- `PROJECT_VIEW` tercatat dari server dengan entity yang benar.
- `PROJECT_SAVE` tercatat dari server.

### FR-06 — Project management

- Organizer/owner dapat create draft, edit, menambah role dan skill, lalu publish.
- Status project mengikuti state machine di `business-rules.md`.
- Role menyimpan title, description, slots, dan weighted skill requirements.
- Project mempunyai maxMembers.

Acceptance criteria:
- Project baru default DRAFT.
- Project DRAFT tidak muncul sebagai project OPEN untuk discovery umum.
- Publish mengubah status menjadi OPEN.
- Hanya owner atau role yang berwenang dapat mengubah project.

### FR-07 — Join request & team formation

- Mahasiswa memilih ProjectRole dan membuat JoinRequest.
- Status awal PENDING.
- Organizer/owner dapat approve/reject.
- Pengajuan PENDING ganda untuk user dan role yang sama ditolak.
- Approval memeriksa kapasitas role, kapasitas project, status project, serta konsistensi relasi project-role-team.
- Setelah approve, sistem memasukkan user ke team yang benar.

Acceptance criteria:
- User tidak dapat mengajukan diri ke role milik project lain.
- Tidak ada overbooking pada role atau project, termasuk saat dua approval terjadi bersamaan.
- Hanya pihak berwenang yang dapat mereview request.
- Join request yang ditolak/ditarik tidak memberikan akses workspace.

### FR-08 — Workspace & task

- Workspace menampilkan task board, anggota tim, role, dan availability.
- Task memiliki title, description, status, assignee, dueAt, completedAt.
- Anggota dengan izin dapat membuat/mengubah task dan assign ke anggota tim.
- Status task mengikuti state machine.
- Catat `TASK_COMPLETED` pada penyelesaian.

Acceptance criteria:
- Assignee harus anggota tim/project terkait atau null.
- Status transition ilegal ditolak.
- Task tidak dapat diakses oleh pengguna luar tanpa izin.

### FR-09 — Evidence

- Evidence type: LINK, FILE, TEXT.
- Evidence terhubung ke task dan user pembuat.
- FILE disimpan di Supabase Storage dan database hanya menyimpan path.
- LINK menyimpan URL.
- TEXT menyimpan deskripsi teks.
- Catat `EVIDENCE_ADDED`.

Acceptance criteria:
- Tipe evidence harus sesuai dengan field yang diisi.
- File upload memvalidasi MIME type dan ukuran.
- User tidak dapat memasang evidence ke task yang tidak dapat diaksesnya.

### FR-10 — Portfolio

- Entry memiliki title, description kontribusi individu, publicSlug, dan optional task/evidence reference.
- Draft memiliki `publishedAt = null`.
- Publish membuat publicSlug unik dan mengisi publishedAt.
- Public page read-only hanya menampilkan entry yang dipublikasikan.
- Catat `PORTFOLIO_PUBLISHED`.

Acceptance criteria:
- Draft tidak dapat dibuka oleh publik.
- Slug unik.
- Portfolio publik tidak membocorkan evidence privat atau file yang tidak dimaksudkan publik.
- User hanya dapat mengedit portfolio miliknya atau oleh admin yang berwenang.

### FR-11 — Notifications

- Notification terhubung ke User, memiliki type, JSON payload, readAt, createdAt.
- Minimal event notifikasi: join request masuk, join request approved/rejected, task assigned, dan update relevan yang disepakati.
- User dapat menandai notifikasi sebagai dibaca.

Acceptance criteria:
- User hanya dapat membaca/mengubah notification miliknya.
- Pembuatan notification idempotent untuk satu business event bila retry dapat terjadi.

### FR-12 — Admin/organizer & metrics

- Kelola project dan community.
- Lihat serta review join request PENDING.
- Tampilkan metrics:
  - Median time from first browse to first project save.
  - Share mahasiswa yang join proyek.
  - Jumlah proyek yang memenuhi brief (semua role terisi + task DONE ≥ threshold).
  - Jumlah portfolio dengan ≥ 1 link deliverable.
  - Pre/post assessment delta.

Acceptance criteria:
- Data metrics berasal dari MetricEvent dan tabel domain, bukan angka hard-coded.
- Setiap metrik mempunyai definisi denominator, timeframe, dan filter yang terdokumentasi.
- Scope data mengikuti hak admin/organizer.

### FR-13 — Background/system processes

- Email verification saat register.
- Recompute matching setelah assessment submit, perubahan skill/availability, atau project baru dipublish.
- Cleanup expired verification melalui cron harian.
- Metrics aggregation melalui cron atau on-demand query.
- Insert notification ketika event bisnis yang relevan terjadi.

Acceptance criteria:
- Proses dapat diulang tanpa membuat duplikasi yang tidak diinginkan.
- Kegagalan proses async dapat ditelusuri melalui log tanpa membocorkan secret.

## 8. Business success metrics

Metrik awal yang ingin dipantau:

1. Median waktu dari first browse ke first project save.
2. Persentase mahasiswa yang join proyek.
3. Jumlah proyek yang memenuhi brief.
4. Jumlah portfolio dengan setidaknya satu link deliverable.
5. Perubahan hasil assessment pre/post.

Definisi operasional detail dan baseline belum tersedia; lihat `open-decisions.md`.

## 9. Non-functional requirements

- Security: autentikasi, role-based authorization, ownership checks, validasi server, proteksi IDOR, dan perlindungan secret.
- Reliability: operasi multi-record menggunakan transaksi; proses async dapat di-retry dengan aman.
- Maintainability: domain logic modular, typed, dan unit-testable.
- Performance: query memakai pagination, filter di database, dan index yang relevan; hindari N+1 query.
- Accessibility: form memiliki label, error jelas, navigasi keyboard, dan kontras yang memadai.
- Responsive: layout usable di mobile, tablet, dan desktop.
- Observability: log error dan event penting tanpa data sensitif.
- Privacy: portfolio publik hanya mengekspos data yang dipilih untuk dipublikasikan.

Target angka performa, availability, dan retention belum ditetapkan dan tidak boleh dikarang sebagai komitmen produk.

## 10. Prioritas

- P0: Auth/verification, profile, assessment, matching, project discovery, project management, join request/team, workspace/task/evidence, portfolio.
- P1: notifications, admin/organizer metrics, seed/demo, background jobs, hardening.
- P2 / perlu keputusan: chat internal, kalender, bookmark persisten, fitur sosial lain.

## 11. Pertanyaan terbuka

Lihat `open-decisions.md`. Agent boleh mengerjakan bagian yang tidak terblokir, tetapi harus mencatat asumsi untuk setiap keputusan teknis/produk yang belum ditetapkan.
