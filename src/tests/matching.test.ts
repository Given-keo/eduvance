import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PROJECT_WINDOW,
  PROJECT_WEIGHTS,
  TEAM_WEIGHTS,
  makeMatchingScore,
  scoreProject,
  scoreTeam,
} from '@/lib/domain/matching'
import {
  makeAssessment,
  makeMember,
  makeProject,
  makeRole,
  makeRoleSkill,
  makeTeam,
  makeUser,
  makeUserSkill,
} from './fixtures'

describe('matching weights', () => {
  it('keeps the exact weights from the source specification', () => {
    expect(PROJECT_WEIGHTS).toEqual({ skillFit: 0.35, interestFit: 0.25, availabilityFit: 0.25, roleFit: 0.15 })
    expect(TEAM_WEIGHTS).toEqual({
      complementarySkillFit: 0.4,
      availabilityOverlap: 0.3,
      roleNeedsFulfilled: 0.2,
      communicationPrefMatch: 0.1,
    })
    expect(DEFAULT_PROJECT_WINDOW).toEqual({ start: 1080, end: 1260, timezone: 'Asia/Jakarta' })
  })
})

describe('scoreProject', () => {
  const baseInput = () => ({
    user: makeUser(),
    assessment: makeAssessment({
      interests: [{ interestId: 'in_fe', weight: 5 }],
      skills: [{ skillId: 'sk_react', level: 'EXPERT' as const }],
    }),
    userSkills: [makeUserSkill('u1', 'sk_react')],
    project: makeProject(),
    roles: [makeRole()],
    roleSkills: [makeRoleSkill('role1', 'sk_react')],
    projectInterestIds: ['in_fe'],
  })

  it('returns 100 when every component is perfect', () => {
    const result = scoreProject(baseInput())
    expect(result.score).toBe(100)
    expect(result.components).toEqual({
      skillFit: 1,
      interestFit: 1,
      availabilityFit: 1,
      roleFit: 1,
    })
    expect(result.reasons).toContain('skill_fit:100')
    expect(result.reasons).toContain('interest_fit:100')
    expect(result.reasons).toContain('availability_fit:100')
  })

  it('scores only skill and role when the user has no assessment', () => {
    const result = scoreProject({ ...baseInput(), assessment: undefined })
    expect(result.components.interestFit).toBe(0)
    expect(result.components.availabilityFit).toBe(0)
    expect(result.components.skillFit).toBe(1)
    expect(result.components.roleFit).toBe(1)
    expect(result.score).toBe(50)
  })

  it('treats partial availability overlap proportionally', () => {
    const assessment = makeAssessment({
      interests: [],
      availability: [{ id: 'av2', dayOfWeek: 'MON', startMinute: 1080, endMinute: 1440, timezone: 'Asia/Jakarta' }],
    })
    const result = scoreProject({ ...baseInput(), assessment })
    expect(result.components.availabilityFit).toBe(0.5)
    expect(result.score).toBe(62.5)
  })

  it('never leaves the 0–100 range', () => {
    const result = scoreProject({ ...baseInput(), roleSkills: [] })
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })
})

describe('scoreTeam', () => {
  const baseInput = () => {
    const member = makeUser({
      id: 'u2',
      email: 'dimas@eduvance.ac.id',
      name: 'Dimas',
      communicationPref: 'CHAT',
    })
    return {
      user: makeUser(),
      assessment: makeAssessment(),
      userSkills: [makeUserSkill('u1', 'sk_react'), makeUserSkill('u1', 'sk_typescript')],
      team: makeTeam(),
      members: [makeMember()],
      allUsers: [makeUser(), member],
      allUserSkills: [makeUserSkill('u1', 'sk_react'), makeUserSkill('u1', 'sk_typescript'), makeUserSkill('u2', 'sk_react')],
      allAssessments: [makeAssessment(), makeAssessment({ id: 'ass2', userId: 'u2' })],
      roles: [makeRole(), makeRole({ id: 'role2', title: 'Backend Developer' })],
    }
  }

  it('applies all four team weights correctly', () => {
    const result = scoreTeam(baseInput())
    expect(result.components).toEqual({
      complementarySkillFit: 0.5,
      availabilityOverlap: 1,
      roleNeedsFulfilled: 0.5,
      communicationPrefMatch: 1,
    })
    expect(result.score).toBe(70)
  })

  it('lowers the communication component when preferences differ', () => {
    const input = baseInput()
    const other = input.allUsers.find((u) => u.id === 'u2')!
    const result = scoreTeam({
      ...input,
      allUsers: input.allUsers.map((u) => (u.id === other.id ? { ...u, communicationPref: 'ASYNC' as const } : u)),
    })
    expect(result.components.communicationPrefMatch).toBe(0.5)
    expect(result.score).toBe(65)
  })
})

describe('makeMatchingScore', () => {
  it('creates a stable id and stores reasons', () => {
    const score = makeMatchingScore('u1', 'PROJECT', 'p1', { score: 72.5, reasons: ['skill_fit:80'] })
    expect(score.id).toBe('match_u1_PROJECT_p1')
    expect(score.score).toBe(72.5)
    expect(score.reasons).toEqual(['skill_fit:80'])
    expect(Number.isNaN(Date.parse(score.computedAt))).toBe(false)
  })
})
