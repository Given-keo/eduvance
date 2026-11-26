import type { AppData } from '../types'
import { LEVEL_SCORE } from '../constants'

export const TASK_DONE_THRESHOLD = 3

export interface MetricCard {
  key: string
  value: string
  detail: string
}

function median(numbers: number[]) {
  if (numbers.length === 0) return 0
  const sorted = [...numbers].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
}

function minutesBetween(from: string, to: string) {
  return Math.max(0, (new Date(to).getTime() - new Date(from).getTime()) / 60000)
}

export function browseToSaveMinutes(data: AppData) {
  const perUser = new Map<string, { firstView?: string; firstSave?: string }>()
  for (const event of data.metricEvents) {
    if (!event.userId) continue
    const entry = perUser.get(event.userId) ?? {}
    if (event.eventType === 'PROJECT_VIEW' && !entry.firstView) entry.firstView = event.createdAt
    if (event.eventType === 'PROJECT_SAVE' && !entry.firstSave) entry.firstSave = event.createdAt
    perUser.set(event.userId, entry)
  }
  return median(
    [...perUser.values()]
      .filter((e) => e.firstView && e.firstSave)
      .map((e) => minutesBetween(e.firstView!, e.firstSave!)),
  )
}

export function joinedStudentShare(data: AppData) {
  const students = data.users.filter((u) => u.role === 'STUDENT')
  if (students.length === 0) return 0
  const joined = new Set(data.teamMembers.map((m) => m.userId))
  return (students.filter((u) => joined.has(u.id)).length / students.length) * 100
}

export function completedProjects(data: AppData) {
  return data.projects.filter((project) => {
    const roles = data.projectRoles.filter((r) => r.projectId === project.id)
    const rolesFilled = roles.every(
      (role) => data.teamMembers.filter((m) => m.roleId === role.id).length >= role.slots,
    )
    const doneTasks = data.tasks.filter((t) => t.projectId === project.id && t.status === 'DONE').length
    return rolesFilled && doneTasks >= TASK_DONE_THRESHOLD && roles.length > 0
  }).length
}

export function portfoliosWithDeliverable(data: AppData) {
  const withLink = new Set(
    data.evidence.filter((e) => e.type === 'LINK' && e.isPublic).map((e) => e.id),
  )
  return data.portfolio.filter((p) => p.publishedAt && p.evidenceId && withLink.has(p.evidenceId))
    .length
}

/** Pre/post proxy: summed skill level score of first vs latest assessment, averaged across users. */
export function assessmentDelta(data: AppData) {
  const deltas = data.users
    .map((user) => {
      const versions = data.assessments
        .filter((a) => a.userId === user.id)
        .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt))
      if (versions.length < 2) return 0
      const score = (assessmentSkillLevels: { skillId: string; level: keyof typeof LEVEL_SCORE }[]) =>
        assessmentSkillLevels.reduce((sum, s) => sum + LEVEL_SCORE[s.level], 0)
      return score(versions[versions.length - 1].skills) - score(versions[0].skills)
    })
    .filter((value) => value !== 0)
  return deltas.length === 0 ? 0 : deltas.reduce((a, b) => a + b, 0) / deltas.length
}

export function computeMetrics(data: AppData) {
  return {
    browseToSave: browseToSaveMinutes(data),
    joinedShare: joinedStudentShare(data),
    completedProjects: completedProjects(data),
    portfolioLinks: portfoliosWithDeliverable(data),
    assessmentDelta: assessmentDelta(data),
  }
}
