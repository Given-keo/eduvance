# IMPLEMENTATION PLAN — EDuvance MVP

Bangun secara bertahap dan validasi setiap fase. Agent tidak boleh melewati pengujian dasar hanya untuk mengejar banyaknya halaman.

## Phase 0 — Repository audit and technical decisions

Tasks:
- Audit repository dan runtime.
- Pilih package manager dan siapkan lint, format, type-check, test scripts.
- Periksa versi stabil Next.js/React/Prisma/Supabase dan kompatibilitasnya.
- Buat `DECISIONS.md` untuk keputusan yang perlu dicatat.
- Finalisasi pilihan email provider dan deployment target bila sudah diketahui.

Deliverables:
- Project skeleton.
- README setup awal.
- `.env.example`.
- Catatan dependency/version decisions.

Exit criteria:
- App dapat dijalankan lokal.
- Lint/type-check dasar berjalan.

## Phase 1 — App foundation and data layer

Tasks:
- Setup Next.js App Router + TypeScript + Tailwind + shadcn/ui.
- Setup Supabase server/client helpers.
- Setup Prisma client singleton dan PostgreSQL datasource.
- Implement enum/model sesuai `database.md`.
- Buat migration pertama dan seed taxonomy.
- Buat layout public, authenticated, admin.
- Buat helper auth/permission dasar.

Deliverables:
- Database schema dan migration.
- Prisma client.
- Navigation/layout responsif.
- Seed 15 career interests dan 40 skills (target awal).

Exit criteria:
- `prisma validate`, migration, seed berhasil.
- Protected route dan basic layouts berjalan.

## Phase 2 — Authentication and campus verification

Tasks:
- Register, login, logout.
- Domain allowlist `.ac.id`/kampus pilot.
- Campus verification token dan email delivery.
- Verify page, expiry, resend.
- Middleware redirect + server-side guard.
- Error handling dan rate-limiting strategy.

Deliverables:
- Auth flow end-to-end.
- Email verification integration.

Exit criteria:
- Skenario register, verify, expired, resend, already registered, domain rejected teruji.
- Tidak ada secret di client bundle.

## Phase 3 — Student profile and assessment

Tasks:
- StudentProfile create/edit.
- Assessment wizard 3–4 langkah.
- Interest max 3 + weight.
- Skill + SkillLevel.
- Availability grid + timezone.
- Communication preference + bio.
- Assessment versioning.
- Sync UserSkill dengan source yang benar.
- Track ASSESSMENT_SUBMITTED.

Deliverables:
- Onboarding wizard.
- Profile pages.
- Assessment persistence.

Exit criteria:
- Invalid data ditolak server.
- Assessment dan child records disimpan atomically.
- Unit/integration tests lulus.

## Phase 4 — Matching engine and dashboard

Tasks:
- Implement pure matching functions.
- Definisikan dan catat asumsi untuk komponen yang belum jelas.
- Buat reason/explainability builder.
- Recompute service + upsert MatchingScore.
- Trigger setelah assessment dan data relevan berubah.
- Dashboard top 5 project dan top 3 skill.

Deliverables:
- Unit-tested matching module.
- Matching cache records.
- Dashboard rekomendasi.

Exit criteria:
- Skor berada di rentang 0–100.
- Bobot formula utama tidak berubah.
- `reasons` tersimpan dan tampil di UI.
- Perubahan profil memicu invalidate/recompute.

## Phase 5 — Project and community discovery/management

Tasks:
- Project list, filters, detail.
- Create/edit draft project.
- Manage project roles and role skills.
- Publish project.
- Community basic management.
- Track PROJECT_VIEW dan PROJECT_SAVE.
- Organizer/owner authorization.

Deliverables:
- Project discovery and detail.
- Project creation/edit/publish.
- Organizer project screens.

Exit criteria:
- Project DRAFT/OPEN visibility sesuai rules.
- Role dan skill relation tervalidasi.
- Owner-only edit checks teruji.

## Phase 6 — Join request and team formation

Tasks:
- Submit/withdraw join request.
- Organizer review queue.
- Approve/reject flow.
- Team creation/selection policy sesuai keputusan produk.
- Transactional capacity enforcement.
- TeamMember records.
- Notification events.
- Track JOIN_REQUEST dan TEAM_JOINED.

Deliverables:
- Join request workflow.
- Team membership.
- Request notifications.

Exit criteria:
- Duplicate pending ditolak.
- Slot dan maxMembers tidak dapat terlampaui secara concurrent.
- User yang belum approved tidak memiliki akses workspace.

## Phase 7 — Workspace, task board, evidence

Tasks:
- Workspace authorization.
- Team member summary.
- Task CRUD dan assignment.
- Task state transition.
- Task board UI.
- Evidence link/text/file.
- Supabase Storage upload policy.
- Track TASK_COMPLETED dan EVIDENCE_ADDED.

Deliverables:
- Workspace task board.
- Task detail.
- Evidence upload/list.

Exit criteria:
- Task hanya dapat diakses/dimodifikasi pihak berwenang.
- Task assignment memvalidasi keanggotaan.
- File storage private-by-default dan tervalidasi.

## Phase 8 — Portfolio

Tasks:
- List portfolio user.
- Create/edit draft.
- Associate task/evidence.
- Publish slug.
- Public read-only page.
- Visibility/security checks.
- Track PORTFOLIO_PUBLISHED.

Deliverables:
- Portfolio editor.
- Public portfolio page.

Exit criteria:
- Draft tidak dapat dibuka publik.
- Slug unik.
- Hanya entry/evidence yang diizinkan tampil publik.

## Phase 9 — Notifications, admin and metrics

Tasks:
- Notification list/read state.
- Organizer/admin project/community/request management.
- Metrics queries and dashboard.
- Metrics definitions documented.
- Background jobs: cleanup verification, matching recompute, aggregation.

Deliverables:
- Notifications page.
- Admin metrics dashboard.
- Cron/job scripts.

Exit criteria:
- Metrik berasal dari data nyata.
- Authorization scope teruji.
- Background jobs idempotent dan terobservasi.

## Phase 10 — QA, demo seed, hardening and release

Tasks:
- Seed dataset sesuai target.
- End-to-end main happy paths dan negative cases.
- Security review (IDOR, role, storage, public portfolio, secrets).
- Responsive/accessibility pass.
- Performance query/pagination review.
- Deployment documentation.
- Staging smoke test.

Deliverables:
- MVP release candidate.
- Setup, migration, seed, test, deploy docs.

Exit criteria:
- Semua acceptance criteria P0 lulus.
- Lint/type-check/tests/build lulus.
- Tidak ada blocker security severity tinggi yang diketahui.


