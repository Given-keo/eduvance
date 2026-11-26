import { describe, expect, it } from 'vitest'
import {
  DEMO_CREDENTIALS,
  createDemoUserWithPassword,
  createSeedData,
  reseedSlug,
} from '@/lib/data/seed'
import { recomputeMatching } from '@/lib/data/store'
import { hashPassword, publicUrl, slugify, uid } from '@/lib/utils'

describe('demo seed invariants', () => {
  const data = createSeedData()

  it('seeds the documented catalog sizes', () => {
    expect(data.users).toHaveLength(30)
    expect(data.skills).toHaveLength(40)
    expect(data.interests).toHaveLength(15)
    expect(data.projects).toHaveLength(6)
    expect(data.communities).toHaveLength(4)
    expect(data.tasks).toHaveLength(20)
    expect(data.evidence).toHaveLength(10)
    expect(data.portfolio).toHaveLength(6)
  })

  it('provides working demo credentials for all three roles', () => {
    for (const credentials of Object.values(DEMO_CREDENTIALS)) {
      const user = data.users.find((u) => u.email === credentials.email)
      expect(user, `missing demo user ${credentials.email}`).toBeDefined()
      const stored = data.credentials.find((c) => c.userId === user!.id)
      expect(stored?.passwordHash).toBe(hashPassword(credentials.password))
    }
    expect(data.users.find((u) => u.email === DEMO_CREDENTIALS.admin.email)?.role).toBe('ADMIN')
    expect(data.users.find((u) => u.email === DEMO_CREDENTIALS.organizer.email)?.role).toBe('ORGANIZER')
  })

  it('uses unique slugs everywhere uniqueness matters', () => {
    const skillSlugs = data.skills.map((s) => s.slug)
    const interestSlugs = data.interests.map((i) => i.slug)
    const projectSlugs = data.projects.map((p) => p.slug)
    const portfolioSlugs = data.portfolio.map((p) => p.publicSlug)
    expect(new Set(skillSlugs).size).toBe(skillSlugs.length)
    expect(new Set(interestSlugs).size).toBe(interestSlugs.length)
    expect(new Set(projectSlugs).size).toBe(projectSlugs.length)
    expect(new Set(portfolioSlugs).size).toBe(portfolioSlugs.length)
  })

  it('has no orphan foreign keys', () => {
    const userIds = new Set(data.users.map((u) => u.id))
    const projectIds = new Set(data.projects.map((p) => p.id))
    const taskIds = new Set(data.tasks.map((t) => t.id))
    const skillIds = new Set(data.skills.map((s) => s.id))
    const interestIds = new Set(data.interests.map((i) => i.id))

    expect(data.assessments.every((a) => userIds.has(a.userId))).toBe(true)
    expect(data.assessments.every((a) => a.interests.every((i) => interestIds.has(i.interestId)))).toBe(true)
    expect(data.assessments.every((a) => a.skills.every((s) => skillIds.has(s.skillId)))).toBe(true)
    expect(data.userSkills.every((s) => userIds.has(s.userId) && skillIds.has(s.skillId))).toBe(true)
    expect(data.projectRoles.every((r) => projectIds.has(r.projectId))).toBe(true)
    expect(data.roleSkills.every((rs) => skillIds.has(rs.skillId))).toBe(true)
    expect(data.teamMembers.every((m) => userIds.has(m.userId))).toBe(true)
    expect(data.tasks.every((t) => projectIds.has(t.projectId))).toBe(true)
    expect(data.evidence.every((e) => taskIds.has(e.taskId) && userIds.has(e.userId))).toBe(true)
  })
})

describe('recomputeMatching', () => {
  it('creates one score per user/visible project and per user/team', () => {
    const data = recomputeMatching(createSeedData())
    const visibleProjects = data.projects.filter((p) => p.status === 'OPEN' || p.status === 'IN_PROGRESS').length
    const expected = data.users.length * (visibleProjects + data.teams.length)
    expect(data.matchingScores).toHaveLength(expected)
    expect(data.matchingScores.every((s) => s.score >= 0 && s.score <= 100)).toBe(true)
    expect(new Set(data.matchingScores.map((s) => s.id)).size).toBe(expected)
  })

  it('does not mutate the input array reference identity of domain records', () => {
    const data = createSeedData()
    const user = data.users[0]
    recomputeMatching(data)
    expect(data.users[0]).toBe(user)
  })
})

describe('demo user creation and helpers', () => {
  it('creates an unverified student with credential and verification token', () => {
    const data = createSeedData()
    const user = createDemoUserWithPassword(data, {
      name: 'Baru',
      email: 'baru@eduvance.ac.id',
      campus: 'Universitas Nusantara',
      major: 'Informatika',
      semester: 4,
      password: 'demo123',
    })
    expect(user.role).toBe('STUDENT')
    expect(user.emailVerified).toBe(false)
    expect(data.credentials.find((c) => c.userId === user.id)?.passwordHash).toBe(hashPassword('demo123'))
    expect(data.verificationTokens.some((t) => t.userId === user.id)).toBe(true)
    expect(data.notifications.some((n) => n.userId === user.id && n.type === 'SYSTEM')).toBe(true)
  })

  it('resolves duplicate slugs with a numeric suffix', () => {
    expect(reseedSlug('Kampus Connect', ['kampus-connect'])).toBe('kampus-connect-2')
    expect(reseedSlug('Kampus Connect', ['kampus-connect', 'kampus-connect-2'])).toBe('kampus-connect-3')
  })

  it('builds public portfolio URLs from the current base path', () => {
    expect(slugify('  Portofolio Rani! ')).toBe('portofolio-rani')
    expect(publicUrl('rani-portfolio')).toMatch(/\/p\/rani-portfolio$/)
    expect(uid('u')).toMatch(/^u_/)
  })
})
