import type {
  AppData,
  JoinRequest,
  Project,
  Session,
  Task,
  TeamMember,
  User,
} from '../types'

export function canManageProject(user: User | null, project: Project) {
  if (!user) return false
  return user.role === 'ADMIN' || project.organizerId === user.id
}

export function canAccessWorkspace(data: AppData, user: User | null, projectId: string) {
  if (!user) return false
  const project = data.projects.find((p) => p.id === projectId)
  if (!project) return false
  if (canManageProject(user, project)) return true
  return data.teamMembers.some(
    (m) => m.userId === user.id && data.teams.some((t) => t.id === m.teamId && t.projectId === projectId),
  )
}

export function canManageTask(data: AppData, user: User | null, task: Task) {
  if (!canAccessWorkspace(data, user, task.projectId)) return false
  if (!user) return false
  const project = data.projects.find((p) => p.id === task.projectId)
  if (project && canManageProject(user, project)) return true
  return task.assignedTo === user.id || task.assignedTo === undefined
}

export function canReviewRequest(data: AppData, user: User | null, request: JoinRequest) {
  if (!user) return false
  const project = data.projects.find((p) => p.id === request.projectId)
  if (!project) return false
  return canManageProject(user, project)
}

export function isVerified(user: User | null) {
  return Boolean(user?.emailVerified)
}

export function requireVerified(user: User | null) {
  return isVerified(user)
}

export function activeMembership(data: AppData, userId: string, projectId: string): TeamMember | undefined {
  const teamIds = new Set(data.teams.filter((t) => t.projectId === projectId).map((t) => t.id))
  return data.teamMembers.find((m) => m.userId === userId && teamIds.has(m.teamId))
}

export function isSessionValid(data: AppData, session: Session | null) {
  if (!session) return false
  return data.users.some((u) => u.id === session.userId)
}

export const TASK_TRANSITIONS: Record<Task['status'], Task['status'][]> = {
  TODO: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['BLOCKED', 'DONE', 'TODO'],
  BLOCKED: ['TODO', 'IN_PROGRESS'],
  DONE: ['IN_PROGRESS'],
}

export function canTransitionTask(from: Task['status'], to: Task['status']) {
  return from === to || TASK_TRANSITIONS[from].includes(to)
}
