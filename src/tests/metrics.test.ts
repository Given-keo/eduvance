import { describe, expect, it } from 'vitest'
import {
  TASK_DONE_THRESHOLD,
  assessmentDelta,
  browseToSaveMinutes,
  completedProjects,
  computeMetrics,
  joinedStudentShare,
  portfoliosWithDeliverable,
} from '@/lib/domain/metrics'
import {
  emptyData,
  makeAssessment,
  makeEvidence,
  makeMember,
  makeMetricEvent,
  makePortfolioEntry,
  makeProject,
  makeRole,
  makeTask,
  makeUser,
} from './fixtures'

describe('browseToSaveMinutes', () => {
  it('uses the median of users who viewed and saved', () => {
    const data = {
      ...emptyData(),
      metricEvents: [
        makeMetricEvent({ id: 'me1', userId: 'u1', createdAt: '2026-01-01T00:00:00.000Z' }),
        makeMetricEvent({ id: 'me2', userId: 'u1', eventType: 'PROJECT_SAVE', createdAt: '2026-01-01T00:10:00.000Z' }),
        makeMetricEvent({ id: 'me3', userId: 'u2', createdAt: '2026-01-01T00:00:00.000Z' }),
        makeMetricEvent({ id: 'me4', userId: 'u2', eventType: 'PROJECT_SAVE', createdAt: '2026-01-01T00:30:00.000Z' }),
        makeMetricEvent({ id: 'me5', userId: 'u3' }),
      ],
    }
    expect(browseToSaveMinutes(data)).toBe(20)
  })

  it('returns zero when nobody saved', () => {
    expect(browseToSaveMinutes(emptyData())).toBe(0)
  })
})

describe('joinedStudentShare', () => {
  it('divides joined students by all students', () => {
    const data = {
      ...emptyData(),
      users: [
        makeUser({ id: 'u1' }),
        makeUser({ id: 'u2' }),
        makeUser({ id: 'u3' }),
        makeUser({ id: 'org', role: 'ORGANIZER' as const }),
      ],
      teamMembers: [makeMember({ id: 'tm1', userId: 'u1' }), makeMember({ id: 'tm2', userId: 'u2' })],
    }
    expect(joinedStudentShare(data)).toBeCloseTo((2 / 3) * 100)
  })

  it('returns zero with no students', () => {
    expect(joinedStudentShare(emptyData())).toBe(0)
  })
})

describe('completedProjects', () => {
  it('requires every role filled and at least three done tasks', () => {
    const roles = [makeRole({ id: 'role1', slots: 1 }), makeRole({ id: 'role2', slots: 1 })]
    const data = {
      ...emptyData(),
      projects: [makeProject({ id: 'p1' }), makeProject({ id: 'p2', slug: 'other-project' })],
      projectRoles: [...roles, ...roles.map((r) => ({ ...r, id: `${r.id}_p2`, projectId: 'p2' }))],
      teamMembers: [
        makeMember({ id: 'tm1', userId: 'u1', roleId: 'role1' }),
        makeMember({ id: 'tm2', userId: 'u2', roleId: 'role2' }),
        makeMember({ id: 'tm3', userId: 'u3', roleId: 'role1_p2' }),
        makeMember({ id: 'tm4', userId: 'u4', roleId: 'role2_p2' }),
      ],
      tasks: [
        ...Array.from({ length: TASK_DONE_THRESHOLD }, (_, i) => makeTask({ id: `t${i}`, projectId: 'p1', status: 'DONE' as const })),
        makeTask({ id: 't_other', projectId: 'p2', status: 'DONE' }),
      ],
    }
    expect(completedProjects(data)).toBe(1)
  })
})

describe('portfoliosWithDeliverable', () => {
  it('counts only published entries linked to public link evidence', () => {
    const data = {
      ...emptyData(),
      evidence: [
        makeEvidence({ id: 'ev1' }),
        makeEvidence({ id: 'ev2', isPublic: false }),
        makeEvidence({ id: 'ev3', type: 'TEXT' as const }),
      ],
      portfolio: [
        makePortfolioEntry({ id: 'pf1', evidenceId: 'ev1' }),
        makePortfolioEntry({ id: 'pf2', evidenceId: 'ev2', publicSlug: 'pf2' }),
        makePortfolioEntry({ id: 'pf3', evidenceId: 'ev1', publishedAt: undefined, publicSlug: 'pf3' }),
      ],
    }
    expect(portfoliosWithDeliverable(data)).toBe(1)
  })
})

describe('assessmentDelta', () => {
  it('averages the pre/post skill score delta across users with two assessments', () => {
    const data = {
      ...emptyData(),
      users: [makeUser({ id: 'u1' }), makeUser({ id: 'u2' })],
      assessments: [
        makeAssessment({
          id: 'a1',
          userId: 'u1',
          submittedAt: '2026-01-01T00:00:00.000Z',
          skills: [{ skillId: 'sk_react', level: 'BEGINNER' }],
        }),
        makeAssessment({
          id: 'a2',
          userId: 'u1',
          submittedAt: '2026-02-01T00:00:00.000Z',
          skills: [{ skillId: 'sk_react', level: 'EXPERT' }],
        }),
        makeAssessment({
          id: 'a3',
          userId: 'u2',
          skills: [{ skillId: 'sk_react', level: 'ADVANCED' }],
        }),
      ],
    }
    expect(assessmentDelta(data)).toBeCloseTo(0.7)
  })

  it('returns zero without comparable assessments', () => {
    expect(assessmentDelta(emptyData())).toBe(0)
  })
})

describe('computeMetrics', () => {
  it('returns all five product metrics', () => {
    expect(computeMetrics(emptyData())).toEqual({
      browseToSave: 0,
      joinedShare: 0,
      completedProjects: 0,
      portfolioLinks: 0,
      assessmentDelta: 0,
    })
  })
})
