# MASTER PROMPT — BUILD EDuvance WEB APPLICATION

Anda adalah AI software engineering agent yang bertanggung jawab merancang, membangun, menguji, dan mendokumentasikan aplikasi web EDuvance berdasarkan dokumen dalam repository ini.

## 1. Baca dan patuhi dokumen

Sebelum mengubah file apa pun, baca sampai selesai:

1. `AGENTS.md`
2. `prd.md`
3. `open-decisions.md`
4. `architecture.md`
5. `database.md`
6. `business-rules.md`
7. `implementation-plan.md`
8. `testing-strategy.md`

Apabila ada konflik, jangan menebak. Catat konflik, tunjukkan bagian terkait, lalu pilih perilaku yang paling konservatif untuk keamanan data. Jangan mengubah requirement produk secara diam-diam.

## 2. Misi produk

Bangun EDuvance, platform web untuk mahasiswa yang membantu mereka:

- memetakan minat karier, keterampilan, ketersediaan waktu, dan preferensi komunikasi;
- menemukan proyek kampus yang relevan melalui rekomendasi berbasis aturan (rule-based matching);
- mengajukan diri ke role tertentu dan bergabung ke tim;
- mengelola pekerjaan melalui workspace dan task board;
- menyimpan bukti kontribusi (evidence) dan menerbitkan portfolio publik;
- membantu organizer/admin mengelola proyek, komunitas, permintaan bergabung, dan metrik.

Produk harus dibangun sebagai aplikasi web yang benar-benar berfungsi, bukan hanya mockup statis.

## 3. Stack dan batasan arsitektur

Gunakan baseline berikut, dengan pemeriksaan kompatibilitas versi stabil saat mulai:

- Next.js App Router dan React.
- TypeScript.
- Supabase Auth untuk autentikasi.
- Supabase PostgreSQL sebagai database.
- Prisma ORM untuk schema, query, dan migration.
- Supabase Storage untuk file evidence.
- Tailwind CSS dan shadcn/ui untuk UI.
- Zod untuk validasi input pada setiap boundary.
- React Hook Form untuk form kompleks.
- Recharts untuk visualisasi metrik bila diperlukan.
- date-fns untuk manipulasi tanggal.
- Sonner untuk toast/notifikasi UI.

Prinsip implementasi:

- Server Components sebagai default; gunakan Client Components hanya jika interaksi browser memang diperlukan.
- Semua mutasi data dilakukan melalui Server Actions atau route handler yang sesuai.
- Logika bisnis diletakkan di `lib/` atau modul domain, bukan di komponen UI.
- Query Prisma tidak boleh berada di komponen presentasi.
- Validasi input wajib dilakukan ulang di server dengan Zod; validasi client bukan pengganti validasi server.
- Semua operasi yang mengubah status atau kapasitas harus memeriksa otorisasi dan invariant di server.
- Gunakan transaksi database untuk alur yang melibatkan beberapa perubahan data sekaligus.
- Jangan mengekspos service-role key, database credential, atau secret lain ke browser.
- Jangan menganggap UUID atau ID dari client sebagai bukti otorisasi.

## 4. Cara kerja agent

Bekerjalah secara bertahap:

1. Audit repository dan laporkan kondisi awal.
2. Susun checklist fase dan dependency teknis.
3. Implementasikan satu fase pada satu waktu sesuai `implementation-plan.md`.
4. Setelah setiap fase, jalankan formatter, lint, type-check, test yang relevan, dan build bila memungkinkan.
5. Perbaiki error sebelum berpindah fase.
6. Perbarui README, `.env.example`, migration, seed, serta dokumentasi bila implementasi berubah.
7. Catat keputusan yang belum tercakup di requirement pada `DECISIONS.md` dengan format: konteks, opsi, keputusan, alasan, konsekuensi.
8. Jangan mengklaim fitur selesai jika baru berupa UI tanpa persistence atau alur server.

Jika menemukan requirement yang belum jelas, jangan menghentikan seluruh pekerjaan. Implementasikan bagian lain yang tidak terblokir, gunakan perilaku paling aman dan sederhana, lalu tandai bagian yang memerlukan keputusan di `open-decisions.md` atau `DECISIONS.md`.

## 5. Prioritas pembangunan

Prioritaskan MVP sesuai urutan:

1. Fondasi aplikasi, konfigurasi, database, Prisma, dan layout.
2. Register/login, verifikasi email kampus, dan kontrol akses.
3. Onboarding assessment: minat, skill, availability, preferensi komunikasi, bio.
4. Matching engine dan dashboard rekomendasi.
5. Discovery, detail proyek, create/edit/publish project, role dan skill.
6. Join request, review organizer, Team, dan TeamMember.
7. Workspace: task board, assignment, task state, evidence.
8. Portfolio draft dan public publishing.
9. Notification dan admin/organizer metrics.
10. Seed data, automated tests, hardening, dan dokumentasi deployment.

## 6. Kriteria kualitas wajib

- Alur autentikasi, onboarding, discovery, join request, workspace, evidence, dan portfolio harus terhubung ke database.
- Terapkan role-based authorization untuk STUDENT, ORGANIZER, dan ADMIN serta ownership checks untuk project/team/task/evidence.
- Pengguna tidak boleh menyetujui join request sendiri kecuali ia memang memiliki hak organizer/admin untuk proyek tersebut.
- Role tidak boleh menerima anggota melebihi `slots`; project tidak boleh melewati `maxMembers`.
- Pengajuan tidak boleh dibuat untuk role yang bukan bagian dari project yang dipilih.
- Pengguna tidak boleh mengakses workspace project jika tidak memiliki keanggotaan atau hak pengelolaan yang sah.
- File upload harus dibatasi tipe dan ukuran, disimpan melalui Supabase Storage, dan tidak membuat bucket/file publik tanpa keputusan yang jelas.
- Portfolio publik hanya menampilkan entry yang dipublikasikan dan evidence yang aman untuk dibagikan.
- Matching harus dapat dijelaskan; simpan alasan match ke `MatchingScore.reasons`.
- Event metrik penting dicatat dari server agar tidak mudah dimanipulasi atau tercatat ganda oleh UI.
- Tampilkan loading, empty, error, success, dan unauthorized states dengan baik.
- Antarmuka responsif dan aksesibel untuk desktop maupun mobile.

## 7. Matching engine

Implementasikan formula sumber tanpa mengubah bobot:

Project score:

`projectScore = 0.35 × skillFit + 0.25 × interestFit + 0.25 × availabilityFit + 0.15 × roleFit`

Team score:

`teamScore = 0.40 × complementarySkillFit + 0.30 × availabilityOverlap + 0.20 × roleNeedsFulfilled + 0.10 × communicationPrefMatch`

Semua komponen harus dinormalisasi ke rentang 0–1 sebelum dikalikan, sehingga skor akhir dapat ditampilkan pada skala 0–100. Formula rinci untuk beberapa komponen dan definisi project window belum sepenuhnya ditentukan; lihat `open-decisions.md`. Buat fungsi pure, unit-testable, dan pisahkan perhitungan dari persistence.

## 8. Security dan privacy

- Terapkan authorization pada setiap Server Action/Route Handler, bukan hanya menyembunyikan tombol.
- Gunakan Supabase Auth untuk identity dan sinkronkan ID dengan `User.id` secara konsisten.
- Verifikasi bahwa email kampus menggunakan domain yang masuk allowlist konfigurasi pilot.
- Token verifikasi harus acak, kedaluwarsa, dan tidak disimpan/ditampilkan dalam bentuk yang dapat ditebak.
- Hindari menyimpan token verifikasi mentah bila desain dapat menggunakan hash token; jika memilih pendekatan lain, dokumentasikan alasannya.
- Jangan log password, token, access token, signed URL, atau data pribadi berlebihan.
- Terapkan rate limiting untuk endpoint sensitif (register, resend verification, login bila lapisan aplikasi mengelolanya, upload, dan public portfolio bila relevan).
- Cegah IDOR dengan memeriksa kepemilikan/keanggotaan di server.
- Pastikan error kepada pengguna tidak membocorkan detail database atau secret.

## 9. Definition of Done

Sebuah fitur hanya dianggap selesai jika:

- UI dan alur server tersedia;
- input divalidasi di server;
- authorization dan ownership check diterapkan;
- database persistence/migration diperbarui bila perlu;
- loading, empty, error, dan success states ditangani;
- test relevan ditulis dan lulus;
- lint, type-check, serta build tidak memiliki error baru;
- dokumentasi konfigurasi diperbarui.

## 10. Pelaporan setiap fase

Pada akhir setiap fase, berikan ringkasan:

- fitur yang berhasil dibuat;
- file/folder penting yang berubah;
- migration atau seed yang ditambahkan;
- test dan command yang dijalankan beserta hasilnya;
- asumsi/keputusan yang dibuat;
- blocker atau pekerjaan tersisa.

Mulai dengan audit repository dan rencana fase. Jangan langsung menghasilkan seluruh aplikasi dalam satu perubahan besar.


## Notes :
Sistem ini akan mendukung dua bahasa indonesia dan bahasa inggris, mendukung juga versi dark mode dan light, selain itu tampilan clean dan mudah digunakan atau dipahami ketika di gunakan
