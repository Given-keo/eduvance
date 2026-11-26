# ARCHITECTURE — EDuvance Web Application

## 1. Tujuan arsitektur

Membangun aplikasi web modular dengan Next.js App Router, Supabase Auth/PostgreSQL/Storage, dan Prisma. Business logic harus terpisah dari UI agar mudah diuji dan dikembangkan oleh tim kecil.

## 2. Baseline stack dari rancangan

| Area | Pilihan baseline | Catatan |
|---|---|---|
| Web framework | Next.js 14+ App Router | Periksa versi stabil dan kompatibilitas saat implementasi |
| UI | React 18+, TypeScript 5 | TypeScript strict |
| Database | Supabase PostgreSQL | Relational database |
| ORM | Prisma (Drizzle disebut sebagai alternatif) | Pilih Prisma sebagai default untuk konsistensi dokumen |
| Authentication | Supabase Auth | Email verification |
| Storage | Supabase Storage | Evidence file |
| CSS/UI | Tailwind CSS + shadcn/ui | Komponen dapat dikustomisasi |
| Validation | Zod | Validasi di boundary server |
| Forms | React Hook Form + resolver | Untuk form multi-step/kompleks |
| Charts | Recharts | Dashboard metrics |
| Date utility | date-fns | Tanggal dan format |
| Toast | Sonner | Feedback UI |
| Optional cache/queue | Upstash Redis | Hanya bila kebutuhan queue/cache muncul |
| Email | Supabase/Resend | Detail provider perlu diputuskan |

Versi paket di dokumen sumber adalah snapshot awal. Agent harus memeriksa release stabil saat implementasi dan mencatat perubahan versi.

## 3. High-level architecture

```text
Browser
  |
  v
Next.js App Router
  |-- Public routes (landing, auth, public portfolio/project preview)
  |-- Authenticated routes (dashboard, assessment, projects, teams, workspace, portfolio)
  |-- Admin routes (project/community/request/metrics management)
  |
  v
Server Actions / Route Handlers
  |-- Zod validation
  |-- Authentication + authorization + ownership checks
  |-- Domain services
  |-- Metrics + notifications
  |
  +------> Prisma Client ------> Supabase PostgreSQL
  |
  +------> Supabase Auth
  |
  +------> Supabase Storage
  |
  +------> Email provider (Supabase/Resend)
  |
  +------> Background jobs / cron (platform-dependent)
```

## 4. Application layers

### 4.1 Presentation layer

Next.js pages/layouts dan komponen. Server Components digunakan secara default untuk pengambilan data awal. Client Components hanya untuk wizard, availability grid, task board interaktif, dialog, dan kontrol UI lain yang membutuhkan state/event.

### 4.2 Application layer

Server Actions dan Route Handlers untuk menerima input, memvalidasi, memeriksa session dan permission, memanggil domain service, serta mengembalikan hasil terstruktur.

Konvensi return Server Action:

`{ success: boolean, data?: T, error?: { code: string, message: string } }`

Jangan menyertakan stack trace atau detail database dalam error kepada browser.

### 4.3 Domain layer

Modul business logic:

- Auth & campus verification.
- Assessment/profile.
- Matching.
- Projects/roles.
- Join requests/teams.
- Tasks/evidence.
- Portfolio.
- Notifications.
- Metrics.

Matching engine harus pure functions tanpa query DB agar dapat diuji terpisah.

### 4.4 Data layer

Prisma Client singleton, Prisma schema, migrations, seed. Query kompleks diletakkan pada repository/service atau server page/action, bukan komponen presentasi.

### 4.5 External services

- Supabase Auth: identitas dan email verification.
- Supabase Storage: file evidence.
- Email provider: email verifikasi dan notifikasi yang memerlukan email.
- Cron/queue: cleanup token, matching recompute, metrics aggregation.
- Redis opsional, bukan dependency MVP wajib.

## 5. Identity and authentication integration

- Supabase Auth adalah sumber autentikasi.
- Gunakan Supabase Auth user ID sebagai `User.id` atau buat pemetaan eksplisit yang konsisten. Rekomendasi: gunakan UUID auth user ID sebagai primary key pada tabel `User`.
- Jangan mempercayai data session yang dikirim dari client tanpa verifikasi server.
- Pastikan middleware menangani redirect untuk login/verification/onboarding, tetapi semua Server Actions tetap memeriksa ulang status dan hak akses.
- Untuk operasi admin/service-level, gunakan secret hanya di server.

## 6. Route map

### Public (`src/app/(public)/`)

- `/` — landing page.
- `/login` — login.
- `/register` — register.
- `/verify` — verifikasi token.
- `/p/[slug]` — public portfolio read-only.
- `/projects/[slug]` — project preview publik read-only sesuai visibility.

### Authenticated (`src/app/(app)/`)

- `/onboarding/assessment` — assessment wizard.
- `/onboarding/welcome` — welcome/complete onboarding.
- `/dashboard` — project/skill recommendations.
- `/projects` — project discovery.
- `/projects/new` — create project.
- `/projects/[id]` — detail project.
- `/projects/[id]/edit` — edit project.
- `/teams` — daftar tim pengguna.
- `/teams/[id]` — detail team.
- `/workspace/[projectId]` — project workspace/task board.
- `/workspace/[projectId]/tasks/[taskId]` — task detail.
- `/workspace/[projectId]/members` — anggota dan role.
- `/portfolio` — portfolio milik pengguna.
- `/portfolio/new` — buat portfolio entry.
- `/portfolio/[id]/edit` — edit entry.
- `/profile` dan `/profile/edit` — profil.
- `/notifications` — notifications.

### Admin/Organizer (`src/app/(admin)/`)

- `/admin/projects` — kelola proyek.
- `/admin/projects/[id]` — detail/management proyek.
- `/admin/communities` — kelola komunitas.
- `/admin/communities/[id]` — detail komunitas.
- `/admin/requests` — review join request.
- `/admin/metrics` — dashboard metrics.

Nama route dapat disesuaikan pada implementasi, tetapi jangan menghilangkan kapabilitas fungsional.

## 7. Server Actions / API modules

Sesuai rancangan sumber, kelompokkan mutasi pada:

- `auth.ts` — register, verify, login helpers.
- `assessment.ts` — submit/update assessment.
- `projects.ts` — create/update/publish project, project discovery mutation bila perlu.
- `teams.ts` — team operations.
- `joinRequests.ts` — submit, withdraw, approve, reject.
- `tasks.ts` — create/update/assign/change status.
- `evidence.ts` — add/remove evidence dan upload coordination.
- `portfolio.ts` — create/update/publish.
- `notifications.ts` — read/unread.
- `admin.ts` — organizer/admin management operations.

Route handlers yang disebut dalam rancangan awal:

- `/api/auth/callback`
- `/api/matching/recompute`
- `/api/metrics/summary`
- `/api/webhooks/resend`

Jaga endpoint internal dengan auth/secret signature dan validasi payload.

## 8. Recommended folder structure

```text
eduvance/
├── .env.example
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── public/
│   ├── logos/
│   └── illustrations/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (app)/
│   │   ├── (admin)/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── actions/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── assessment/
│   │   ├── projects/
│   │   ├── workspace/
│   │   ├── portfolio/
│   │   ├── dashboard/
│   │   └── admin/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── matching/
│   │   ├── validators/
│   │   ├── email/
│   │   ├── metrics/
│   │   ├── storage/
│   │   ├── permissions.ts
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── constants.ts
│   │   └── utils.ts
│   ├── types/
│   ├── hooks/
│   ├── middleware.ts
│   └── styles/
├── scripts/
│   ├── seed-skills.ts
│   ├── seed-demo.ts
│   └── recompute-matching.ts
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

## 9. Matching architecture

- Trigger recompute setelah assessment submit, perubahan skill/availability, dan project baru dipublish.
- Ambil data user/project/team yang relevan dalam batch.
- Hitung skor melalui pure functions.
- Simpan/upsert `MatchingScore` dengan unique key `(userId, entityType, entityId)`.
- Simpan explanation sebagai JSON array string pada `reasons`.
- Cache awal 24 jam; invalidate ketika ada perubahan relevan.
- Jika Redis tidak digunakan, implementasi awal dapat memakai `MatchingScore.computedAt` sebagai cache dan background recompute melalui cron/route internal.
- Jangan melakukan query matching berat pada setiap render dashboard.

## 10. Background jobs

| Job | Trigger | Tanggung jawab |
|---|---|---|
| Send verification email | Register/resend | Kirim email verifikasi |
| Recompute matching | Assessment/skill/availability/project change | Hitung dan upsert matching score |
| Cleanup expired verification | Daily cron | Hapus/invalidasi token expired |
| Metrics aggregation | Cron atau on-demand | Hitung funnel dan median |
| Create notification | Business event | Insert notification |

Semua job harus idempotent atau memiliki strategi deduplikasi.

## 11. Authorization architecture

- Buat helper terpusat seperti `requireUser()`, `requireVerifiedUser()`, `requireRole()`, `canManageProject()`, `canAccessWorkspace()`, `canManageTask()`.
- Gunakan deny-by-default.
- Periksa ownership/keanggotaan untuk resource yang mempunyai `userId`, `organizerId`, project, team, atau task relation.
- Middleware adalah convenience untuk redirect, bukan batas keamanan utama.
- Gunakan transaksi untuk approval join request dan pembentukan keanggotaan.

## 12. Error handling and observability

- Gunakan error code domain yang konsisten: `UNAUTHENTICATED`, `EMAIL_NOT_VERIFIED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `CAPACITY_FULL`, `INVALID_STATE`, `CONFLICT`, `INTERNAL_ERROR`.
- Log correlation/request ID untuk alur penting.
- Jangan log secret, email verification token, password, signed URL, atau konten evidence sensitif.
- Tampilkan pesan yang aman dan actionable kepada pengguna.

## 13. Deployment considerations

- Aplikasi Next.js dapat dideploy pada platform yang mendukung App Router dan server runtime.
- Supabase menyediakan PostgreSQL, Auth, dan Storage.
- Konfigurasi cron/background harus disesuaikan dengan platform deployment.
- Jalankan migration sebagai langkah deployment terkontrol; jangan menjalankan destructive migration otomatis tanpa review.
- Set environment variable berbeda untuk local, staging, dan production.
