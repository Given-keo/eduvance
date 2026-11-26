import { describe, expect, it } from 'vitest'
import {
  activeMembership,
  canAccessWorkspace,
  canManageProject,
  canManageTask,
  canReviewRequest,
  canTransitionTask,
  isSessionValid,
  isVerified,
} from '@/lib/domain/permissions'
import {
  emptyData,
  makeJoinRequest,
  makeMember,
  makeProject,
  makeTask,
  makeTeam,
  makeUser,
} from './fixtures'

const student = makeUser({ id: 'u1' })
const otherStudent = makeUser({ id: 'u2', email: 'dimas@eduvance.ac.id' })
const organizer = makeUser({ id: 'owner', role: 'ORGANIZER', email: 'organizer@eduvance.ac.id' })
const admin = makeUser({ id: 'admin', role: 'ADMIN', email: 'admin@eduvance.ac.id' })
const project = makeProject({ organizerId: 'owner' })

describe('project permissions', () => {
  it('lets the organizer and admin manage, but not other students', () => {
    expect(canManageProject(organizer, project)).toBe(true)
    expect(canManageProject(admin, project)).toBe(true)
    expect(canManageProject(student, project)).toBe(false)
    expect(canManageProject(null, project)).toBe(false)
  })
})

describe('workspace permissions', () => {
  const data = () => ({
    ...emptyData(),
    users: [student, otherStudent, organizer, admin],
    projects: [project],
    teams: [makeTeam()],
    teamMembers: [makeMember({ userId: 'u1' })],
  })

  it('grants access to organizers, admins and team members only', () => {
    expect(canAccessWorkspace(data(), organizer, 'p1')).toBe(true)
    expect(canAccessWorkspace(data(), admin, 'p1')).toBe(true)
    expect(canAccessWorkspace(data(), student, 'p1')).toBe(true)
    expect(canAccessWorkspace(data(), otherStudent, 'p1')).toBe(false)
  })

  it('finds the active membership for a project', () => {
    expect(activeMembership(data(), 'u1', 'p1')?.userId).toBe('u1')
    expect(activeMembership(data(), 'u2', 'p1')).toBeUndefined()
  })
})

describe('task permissions and transitions', () => {
  const data = () => ({
    ...emptyData(),
    users: [student, otherStudent, organizer, admin],
    projects: [project],
    teams: [makeTeam()],
    teamMembers: [makeMember({ userId: 'u1' })],
  })

  it('lets the assignee and organizer manage a task', () => {
    const task = makeTask({ assignedTo: 'u1' })
    expect(canManageTask(data(), student, task)).toBe(true)
    expect(canManageTask(data(), organizer, task)).toBe(true)
    expect(canManageTask(data(), otherStudent, task)).toBe(false)
  })

  it('allows unassigned tasks to be picked up by workspace members', () => {
    expect(canManageTask(data(), student, makeTask({ assignedTo: undefined }))).toBe(true)
  })

  it('enforces the documented task state machine', () => {
    expect(canTransitionTask('TODO', 'IN_PROGRESS')).toBe(true)
    expect(canTransitionTask('IN_PROGRESS', 'DONE')).toBe(true)
    expect(canTransitionTask('DONE', 'IN_PROGRESS')).toBe(true)
    expect(canTransitionTask('DONE', 'TODO')).toBe(false)
    expect(canTransitionTask('TODO', 'DONE')).toBe(false)
    expect(canTransitionTask('BLOCKED', 'BLOCKED')).toBe(true)
  })
})

describe('join request review', () => {
  it('allows only the project organizer or admin to review', () => {
    const data = { ...emptyData(), projects: [project] }
    const request = makeJoinRequest()
    expect(canReviewRequest(data, organizer, request)).toBe(true)
    expect(canReviewRequest(data, admin, request)).toBe(true)
    expect(canReviewRequest(data, student, request)).toBe(false)
  })
})

describe('session and verification guards', () => {
  it('checks verification and session validity', () => {
    expect(isVerified(makeUser({ emailVerified: true }))).toBe(true)
    expect(isVerified(makeUser({ emailVerified: false }))).toBe(false)
    expect(isVerified(null)).toBe(false)
    const data = { ...emptyData(), users: [student] }
    expect(isSessionValid(data, { userId: 'u1', createdAt: '2026-01-01T00:00:00.000Z' })).toBe(true)
    expect(isSessionValid(data, { userId: 'missing', createdAt: '2026-01-01T00:00:00.000Z' })).toBe(false)
    expect(isSessionValid(data, null)).toBe(false)
  })
})
