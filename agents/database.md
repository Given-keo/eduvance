# DATABASE DESIGN — EDuvance

## 1. Database stack

- Database: Supabase PostgreSQL.
- ORM: Prisma sebagai pilihan default.
- Auth: Supabase Auth.
- File storage: Supabase Storage.
- Migration: Prisma Migrate.

Dokumen sumber menyediakan schema bergaya Prisma. Agent harus mengubahnya menjadi `schema.prisma` valid, menjalankan `prisma validate`, membuat migration, dan memastikan semua relation memiliki sisi yang benar. Jangan menyalin contoh secara mekanis tanpa validasi.

## 2. Entitas inti

```text
User
 ├─ CampusVerification
 ├─ StudentProfile
 ├─ Assessment ─ AssessmentCareerInterest ─ CareerInterest
 │              └ AssessmentSkill ─ Skill
 ├─ UserSkill ─ Skill
 ├─ Availability
 ├─ JoinRequest ─ ProjectRole
 ├─ TeamMember ─ Team ─ Project
 ├─ Task ─ Evidence
 ├─ PortfolioEntry ─ Evidence
 ├─ Notification
 └─ MetricEvent

Project
 ├─ ProjectRole ─ ProjectRoleSkill ─ Skill
 ├─ Community
 ├─ Team
 ├─ Task
 └─ MatchingScore (cache/polymorphic entity reference)
```

## 3. Enums

### UserRole

- `STUDENT`
- `ORGANIZER`
- `ADMIN`

### SkillLevel

- `BEGINNER`
- `INTERMEDIATE`
- `ADVANCED`
- `EXPERT`

### ProjectStatus

- `DRAFT`
- `OPEN`
- `IN_PROGRESS`
- `COMPLETED`
- `ARCHIVED`

### TeamStatus

- `FORMING`
- `ACTIVE`
- `COMPLETED`
- `DISBANDED`

### JoinRequestStatus

- `PENDING`
- `APPROVED`
- `REJECTED`
- `WITHDRAWN`

### TaskStatus

- `TODO`
- `IN_PROGRESS`
- `BLOCKED`
- `DONE`

### EvidenceType

- `LINK`
- `FILE`
- `TEXT`

### MetricEventType

- `PROJECT_VIEW`
- `PROJECT_SAVE`
- `JOIN_REQUEST`
- `TEAM_JOINED`
- `TASK_COMPLETED`
- `EVIDENCE_ADDED`
- `PORTFOLIO_PUBLISHED`
- `ASSESSMENT_SUBMITTED`

### CommunicationPreference

- `CHAT`
- `VIDEO_CALL`
- `ASYNC`
- `IN_PERSON`

### DayOfWeek

- `MON`, `TUE`, `WED`, `THU`, `FRI`, `SAT`, `SUN`

### MatchEntityType

- `PROJECT`
- `TEAM`

## 4. Model reference

Field types and intended meanings below follow the supplied EDuvance design. Timestamps and IDs should use consistent PostgreSQL/Prisma types.

### User

- `id`: UUID/string primary key; recommended to align with Supabase Auth user ID.
- `email`: unique campus email.
- `emailVerified`: boolean, default false; synchronize with verification lifecycle.
- `role`: UserRole, default STUDENT.
- `createdAt`, `updatedAt`.
- Relations: profile, verification, assessments, userSkills, availabilities, joinRequests, teamMembers, assigned tasks, evidence, portfolio, notifications, metric events, organized projects, organized communities.

### CampusVerification

- `id`, `userId` (unique), `campusEmail`, `token` (unique), `expiresAt`, `verifiedAt` nullable.
- Relation to User with cascade delete.
- Index token.
- Security recommendation: store a hash of the verification token rather than raw token; use one-time token semantics.

### StudentProfile

- `id`, `userId` (unique), `fullName`, `campus`, `major`, `semester`.
- Optional `bio`, `avatarUrl`.
- `communicationPref`, default CHAT.
- Relation to User with cascade delete.

### Assessment

- `id`, `userId`, `version` default 1, `submittedAt`.
- Relations: User, AssessmentCareerInterest[], AssessmentSkill[].
- Index `(userId, submittedAt)`.

### CareerInterest

- `id`, unique `slug`, `name`, optional `description`.
- Relation to AssessmentCareerInterest[].

### AssessmentCareerInterest

- `id`, `assessmentId`, `interestId`, `weight` default 1, expected range 1–5.
- Unique `(assessmentId, interestId)`.
- Assessment cascade delete; CareerInterest reference.

### Skill

- `id`, unique `slug`, `name`, optional `category`.
- Reverse relations to assessment skills, user skills, and project role skills.

### AssessmentSkill

- `id`, `assessmentId`, `skillId`, `level`.
- Unique `(assessmentId, skillId)`.
- Assessment cascade delete.

### UserSkill

- `id`, `userId`, `skillId`, `level`, `source` default `ASSESSMENT`.
- Source values mentioned: `ASSESSMENT`, `MANUAL`, `PORTFOLIO`.
- Unique `(userId, skillId)`; index skillId.
- User cascade delete.

### Availability

- `id`, `userId`, `dayOfWeek`, `startMinute`, `endMinute`, `timezone` default `Asia/Jakarta`.
- `startMinute` and `endMinute` are minutes since midnight; e.g. 1140 = 19:00.
- Index `(userId, dayOfWeek)`.
- Validate `0 ≤ startMinute < endMinute ≤ 1440` in application layer; handle overnight intervals explicitly if product decides to support them.

### Community

- `id`, `name`, optional `description`, `campus`, `organizerId`.
- Organizer relation to User; has projects.

### Project

- `id`, `title`, unique `slug`, `summary`, `brief`, `status` default DRAFT.
- Optional `startDate`, `endDate`.
- `maxMembers` default 4.
- Optional `communityId`, required `organizerId`, `createdAt`.
- Relations: Community?, Organizer, roles, teams, tasks, joinRequests.
- Index `(status, startDate)`.

### ProjectRole

- `id`, `projectId`, `title`, optional `description`, `slots` default 1.
- Relations: Project, skills, teamMembers, joinRequests.
- Index projectId.

### ProjectRoleSkill

- `id`, `projectRoleId`, `skillId`, `weight` default 1, intended 1–5.
- Unique `(projectRoleId, skillId)`.
- ProjectRole cascade delete.

### Team

- `id`, `projectId`, `name`, `status` default FORMING, `createdAt`.
- Relations: Project, members, tasks.
- Index projectId.

### TeamMember

- `id`, `teamId`, `userId`, `projectRoleId`, `joinedAt`.
- Unique `(teamId, userId)`; index userId.
- Relations: Team, User, ProjectRole.
- Application must verify that Team.projectId equals ProjectRole.projectId.

### JoinRequest

- `id`, `projectId`, `projectRoleId`, `userId`, optional `message`.
- `status` default PENDING; `createdAt`; optional `reviewedAt`.
- Unique `(userId, projectRoleId, status)`; index `(projectId, status)`.
- Application must verify role belongs to project.
- Note: unique key includes every status, not only PENDING. It prevents duplicate rows for the same user/role/status; it is not a partial unique index limited to PENDING.

### Task

- `id`, `projectId`, optional `teamId`, `title`, optional `description`.
- `status` default TODO, optional `assignedTo`, `dueAt`, `completedAt`, `createdAt`.
- Relations: Project, Team?, User assignee?, Evidence[], PortfolioEntry[].
- Indexes `(projectId, status)` and `(assignedTo, status)`.

### Evidence

- `id`, `taskId`, `userId`, `type`, optional `url`, optional `filePath`, optional `description`, `createdAt`.
- Relations: Task, User, PortfolioEntry[].
- Indexes taskId and userId.
- Cross-field requirements depend on type and must be validated in application logic.

### PortfolioEntry

- `id`, `userId`, optional `taskId`, optional `evidenceId`.
- `title`, `description`, unique `publicSlug`, optional `publishedAt`, `createdAt`.
- Relations: User, Task?, Evidence?.
- Index `(userId, publishedAt)`.

### Notification

- `id`, `userId`, `type`, JSON `payload`, optional `readAt`, `createdAt`.
- User relation with cascade delete.
- Index `(userId, readAt)`.

### MetricEvent

- `id`, optional `userId`, `eventType`, optional `entityId`, optional JSON `metadata`, `createdAt`.
- Optional User relation.
- Indexes `(eventType, createdAt)` and `(userId, createdAt)`.
- `entityId` is polymorphic in the source design; do not invent a foreign key to one domain table. Validate event/entity pairing in application code.

### MatchingScore

- `id`, `userId`, `entityType`, `entityId`, `score` Float (0–100), JSON `reasons`, `computedAt`.
- Unique `(userId, entityType, entityId)`.
- Index `(userId, entityType, score)`.
- `entityId` is polymorphic and has no direct FK in the source design. Ensure stale cache cleanup/recompute when target entities disappear.

## 5. Constraints and indexes

Requirements from source:

- Prevent duplicate PENDING join requests for `(userId, projectRoleId)` using the supplied unique key or a partial unique index.
- Index `MetricEvent(eventType, createdAt)` for time/funnel queries.
- Index `MatchingScore(userId, entityType, score)` for dashboards.
- Consider `deletedAt` soft-delete only if audit requirements emerge; hard delete is acceptable for MVP per source.
- Store timezone per user/availability and convert at application boundary.
- Seed 30–50 skills and 10–15 career interests.

Additional implementation validations:

- `semester` must obey the pilot range if that limit remains active.
- `weight` for interests and skills must be in defined range.
- Availability minute boundaries must be valid.
- `slots` and `maxMembers` must be positive integers.
- Role, team, project, and join request relationships must be consistent across IDs.
- Do not exceed capacities under concurrent approval; use transaction and appropriate locking/atomic check strategy.

## 6. Seed/demo data

Target seed scenario from source:

- 30 students across majors, semester 3–6.
- 5 projects: 2 from communities, 3 from students.
- 3–5 communities.
- 15 career interests and 40 skills.
- 10–15 join requests.
- 3 active teams.
- 20 tasks.
- 10 evidence records.
- 5 published portfolio entries.

Use clearly synthetic identities/emails and never mix demo credentials/data into production.

## 7. Schema implementation checklist

- [ ] Define Prisma generator and PostgreSQL datasource.
- [ ] Implement every enum and model.
- [ ] Ensure relation opposites are valid.
- [ ] Review polymorphic references (`MetricEvent`, `MatchingScore`).
- [ ] Add database constraints/indexes that Prisma can express.
- [ ] Add SQL migration for partial indexes/check constraints if selected.
- [ ] Run Prisma format and validate.
- [ ] Generate Prisma Client.
- [ ] Apply migration to local/staging database.
- [ ] Test cascade behavior and transaction paths.
- [ ] Seed reference and demo data.
