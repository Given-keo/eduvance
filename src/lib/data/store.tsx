import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { SESSION_KEY, STORAGE_KEY, MAX_EVIDENCE_BYTES } from '../constants'
import type {
  ActionResult,
  AppData,
  AppNotification,
  Assessment,
  Community,
  Evidence,
  EvidenceType,
  ForumReply,
  ForumThread,
  MetricEventType,
  PortfolioEntry,
  Project,
  ProjectRole,
  ProjectRoleSkill,
  Session,
  SkillLevel,
  Task,
  TaskStatus,
  User,
} from '../types'
import { hashPassword, uid } from '../utils'
import { canAccessWorkspace, canManageProject, canManageTask, canReviewRequest, canTransitionTask } from '../domain/permissions'
import { completedModuleIds, isModuleUnlocked, quizResult } from '../domain/learning'
import { makeMatchingScore, scoreProject, scoreTeam } from '../domain/matching'
import { assessmentSchema, emailSchema, evidenceSchema, joinRequestSchema, portfolioSchema, profileSchema, projectSchema, registerSchema, taskSchema } from '../domain/validators'
import { createDemoUserWithPassword, createSeedData, DEMO_CREDENTIALS, reseedSlug } from './seed'
import { FORUM_CATEGORIES, FORUM_REPLIES, FORUM_THREADS } from './forumSeed'
import { LEARNING_MODULES, LEARNING_TRACKS } from './learningSeed'
import { checkSupabase, type SupabaseStatus } from './supabase'

const fail = (code: string, message: string): ActionResult<never> => ({ success: false, error: { code, message } })
const ok = <T,>(data?: T): ActionResult<T> => ({ success: true, data })

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSeedData()
    const parsed = JSON.parse(raw) as AppData
    if (!parsed.users?.length || !parsed.skills?.length) return createSeedData()
    // Migrate localStorage written before learning + forum were introduced.
    if (!parsed.learningTracks?.length) parsed.learningTracks = LEARNING_TRACKS
    if (!parsed.learningModules?.length) parsed.learningModules = LEARNING_MODULES
    if (!parsed.learningProgress) parsed.learningProgress = []
    if (!parsed.forumCategories?.length) parsed.forumCategories = FORUM_CATEGORIES
    if (!parsed.forumThreads?.length) parsed.forumThreads = FORUM_THREADS
    if (!parsed.forumReplies) parsed.forumReplies = FORUM_REPLIES
    return parsed
  } catch {
    return createSeedData()
  }
}

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

export function recomputeMatching(data: AppData) {
  const scores = [] as AppData['matchingScores']
  for (const user of data.users) {
    const assessment = data.assessments.find((a) => a.userId === user.id)
    for (const project of data.projects) {
      if (project.status !== 'OPEN' && project.status !== 'IN_PROGRESS') continue
      const roles = data.projectRoles.filter((r) => r.projectId === project.id)
      const roleSkills = data.roleSkills.filter((rs) => roles.some((r) => r.id === rs.roleId))
      const result = scoreProject({
        user,
        assessment,
        userSkills: data.userSkills,
        project,
        roles,
        roleSkills,
        projectInterestIds: project.interestIds,
      })
      scores.push(makeMatchingScore(user.id, 'PROJECT', project.id, result))
    }
    for (const team of data.teams) {
      const members = data.teamMembers.filter((m) => m.teamId === team.id)
      const roles = data.projectRoles.filter((r) => r.projectId === team.projectId)
      const result = scoreTeam({
        user,
        assessment,
        userSkills: data.userSkills,
        team,
        members,
        allUsers: data.users,
        allUserSkills: data.userSkills,
        allAssessments: data.assessments,
        roles,
      })
      scores.push(makeMatchingScore(user.id, 'TEAM', team.id, result))
    }
  }
  data.matchingScores = scores
  return data
}

interface StoreValue {
  data: AppData
  session: Session | null
  currentUser: User | null
  supabaseStatus: SupabaseStatus | null
  login: (email: string, password: string) => ActionResult<User>
  register: (input: { name: string; email: string; password: string; campus: string; major: string; semester: number }) => ActionResult<User>
  logout: () => void
  switchDemoUser: (role: 'student' | 'organizer' | 'admin') => void
  verifyEmail: (token: string) => ActionResult<User>
  resendToken: () => ActionResult
  updateProfile: (input: { name: string; campus: string; major: string; semester: number; bio: string; communicationPref: User['communicationPref'] }) => ActionResult
  submitAssessment: (input: {
    interests: { interestId: string; weight: number }[]
    skills: { skillId: string; level: SkillLevel }[]
    availability: Assessment['availability']
    communicationPref: User['communicationPref']
    bio: string
  }) => ActionResult
  createProject: (input: {
    title: string
    summary: string
    brief: string
    maxMembers: number
    communityId?: string
    startDate?: string
    endDate?: string
    interestIds?: string[]
    roles: { title: string; description: string; slots: number; skills: { skillId: string; weight: number }[] }[]
  }) => ActionResult<Project>
  updateProject: (projectId: string, patch: Partial<Pick<Project, 'title' | 'summary' | 'brief' | 'status' | 'maxMembers' | 'communityId' | 'startDate' | 'endDate' | 'interestIds'>>) => ActionResult
  publishProject: (projectId: string) => ActionResult
  submitJoinRequest: (projectId: string, roleId: string, message: string) => ActionResult
  withdrawJoinRequest: (requestId: string) => ActionResult
  reviewJoinRequest: (requestId: string, approve: boolean) => ActionResult
  createTask: (projectId: string, input: { title: string; description: string; assignedTo?: string; dueAt?: string }) => ActionResult
  updateTaskStatus: (taskId: string, status: TaskStatus) => ActionResult
  assignTask: (taskId: string, assignedTo?: string) => ActionResult
  addEvidence: (taskId: string, input: { type: EvidenceType; url?: string; description?: string; file?: File; isPublic: boolean }) => ActionResult
  createPortfolio: (input: { title: string; description: string; taskId?: string; evidenceId?: string }) => ActionResult<PortfolioEntry>
  updatePortfolio: (entryId: string, input: { title: string; description: string; taskId?: string; evidenceId?: string }) => ActionResult
  publishPortfolio: (entryId: string) => ActionResult
  createCommunity: (input: { name: string; description: string; campus: string }) => ActionResult
  markNotificationRead: (id: string) => ActionResult
  markAllNotificationsRead: () => ActionResult
  trackEvent: (eventType: MetricEventType, entityId?: string, metadata?: Record<string, string | number | boolean>) => void
  completeLearningModule: (moduleId: string, answers: number[]) => ActionResult<{ score: number }>
  createForumThread: (input: { categoryId: string; title: string; body: string; tags: string[]; projectId?: string }) => ActionResult<ForumThread>
  createForumReply: (threadId: string, body: string) => ActionResult<ForumReply>
  toggleForumReplyLike: (replyId: string) => ActionResult
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => recomputeMatching(loadData()))
  const [session, setSession] = useState<Session | null>(loadSession)
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseStatus | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  }, [session])

  useEffect(() => {
    void checkSupabase().then(setSupabaseStatus)
  }, [])

  const currentUser = data.users.find((u) => u.id === session?.userId) ?? null

  // Apply mutations synchronously on a cloned snapshot so callers can read the
  // generated IDs immediately after the action returns.
  const mutate = useCallback((fn: (draft: AppData) => void) => {
    const draft: AppData = structuredClone(data)
    fn(draft)
    setData(recomputeMatching(draft))
  }, [data])

  const notify = (draft: AppData, userId: string, notification: Omit<AppNotification, 'id' | 'userId' | 'createdAt'>) => {
    draft.notifications.unshift({
      id: uid('n'), userId, ...notification, createdAt: new Date().toISOString(),
    })
  }

  const event = (
    draft: AppData,
    eventType: MetricEventType,
    userId?: string,
    entityId?: string,
    metadata?: Record<string, string | number | boolean>,
  ) => {
    draft.metricEvents.push({ id: uid('me'), userId, eventType, entityId, metadata, createdAt: new Date().toISOString() })
  }

  const value: StoreValue = {
    data,
    session,
    currentUser,
    supabaseStatus,

    login(email, password) {
      const parsed = emailSchema.safeParse(email)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Email kampus tidak valid.')
      const user = data.users.find((u) => u.email === parsed.data)
      const credential = data.credentials.find((c) => c.userId === user?.id)
      if (!user || !credential || credential.passwordHash !== hashPassword(password)) {
        return fail('INVALID_CREDENTIALS', 'Email atau kata sandi salah.')
      }
      setSession({ userId: user.id, createdAt: new Date().toISOString() })
      return ok(user)
    },

    register(input) {
      const parsed = registerSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali data pendaftaran.')
      if (data.users.some((u) => u.email === parsed.data.email)) {
        return fail('CONFLICT', 'Email sudah terdaftar. Silakan masuk.')
      }
      const created: User[] = []
      mutate((draft) => {
        created.push(createDemoUserWithPassword(draft, parsed.data))
      })
      const createdUser = created[0]
      if (createdUser) setSession({ userId: createdUser.id, createdAt: new Date().toISOString() })
      return ok(createdUser)
    },

    logout() {
      setSession(null)
    },

    switchDemoUser(role) {
      const email = role === 'student' ? DEMO_CREDENTIALS.student.email : role === 'organizer' ? DEMO_CREDENTIALS.organizer.email : DEMO_CREDENTIALS.admin.email
      const user = data.users.find((u) => u.email === email)
      if (user) setSession({ userId: user.id, createdAt: new Date().toISOString() })
    },

    verifyEmail(token) {
      const record = data.verificationTokens.find((t) => t.token === token)
      if (!record) return fail('VALIDATION_ERROR', 'Token tidak valid.')
      if (new Date(record.expiresAt).getTime() < Date.now()) return fail('EXPIRED', 'Token kedaluwarsa.')
      mutate((draft) => {
        const user = draft.users.find((u) => u.id === record.userId)
        if (user) user.emailVerified = true
        draft.verificationTokens = draft.verificationTokens.filter((t) => t.token !== token)
      })
      return ok()
    },

    resendToken() {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      mutate((draft) => {
        draft.verificationTokens = draft.verificationTokens.filter((t) => t.userId !== currentUser.id)
        const token = uid('token').replace('_', '')
        draft.verificationTokens.push({ token, userId: currentUser.id, expiresAt: new Date(Date.now() + 86400000).toISOString() })
        notify(draft, currentUser.id, { type: 'SYSTEM', payload: { token, note: 'Token verifikasi demo baru.' } })
      })
      return ok()
    },

    updateProfile(input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const parsed = profileSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali profil.')
      mutate((draft) => {
        const user = draft.users.find((u) => u.id === currentUser.id)
        if (!user) return
        Object.assign(user, parsed.data)
      })
      return ok()
    },

    submitAssessment(input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const parsed = assessmentSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali jawaban assessment.')
      mutate((draft) => {
        const version = Math.max(0, ...draft.assessments.filter((a) => a.userId === currentUser.id).map((a) => a.version)) + 1
        const assessment: Assessment = {
          id: uid('ass'), userId: currentUser.id, version, submittedAt: new Date().toISOString(),
          interests: parsed.data.interests,
          skills: parsed.data.skills,
          availability: parsed.data.availability,
          communicationPref: parsed.data.communicationPref,
          bio: parsed.data.bio,
        }
        draft.assessments.push(assessment)
        draft.userSkills = draft.userSkills.filter((s) => s.userId !== currentUser.id)
        parsed.data.skills.forEach((skill) =>
          draft.userSkills.push({ userId: currentUser.id, skillId: skill.skillId, level: skill.level, source: 'ASSESSMENT' }),
        )
        const user = draft.users.find((u) => u.id === currentUser.id)
        if (user) {
          user.communicationPref = parsed.data.communicationPref
          user.bio = parsed.data.bio
        }
        event(draft, 'ASSESSMENT_SUBMITTED', currentUser.id, assessment.id)
      })
      return ok()
    },

    createProject(input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      if (!currentUser.emailVerified) return fail('EMAIL_NOT_VERIFIED', 'Verifikasi email terlebih dahulu.')
      const parsed = projectSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali data proyek.')
      const created: Project[] = []
      mutate((draft) => {
        const slug = reseedSlug(parsed.data.title, draft.projects.map((p) => p.slug))
        const projectId = uid('p')
        const project: Project = {
          id: projectId, slug, title: parsed.data.title, summary: parsed.data.summary, brief: parsed.data.brief,
          status: 'DRAFT', maxMembers: parsed.data.maxMembers, communityId: parsed.data.communityId,
          organizerId: currentUser.id, createdAt: new Date().toISOString(),
          startDate: parsed.data.startDate || undefined, endDate: parsed.data.endDate || undefined,
          interestIds: parsed.data.interestIds ?? [],
        }
        draft.projects.push(project)
        created.push(project)
        parsed.data.roles.forEach((role) => {
          const roleId = uid('role')
          const projectRole: ProjectRole = {
            id: roleId, projectId, title: role.title, description: role.description, slots: role.slots,
          }
          draft.projectRoles.push(projectRole)
          const skills: ProjectRoleSkill[] = role.skills.map((skill) => ({ roleId, skillId: skill.skillId, weight: skill.weight }))
          draft.roleSkills.push(...skills)
        })
        draft.teams.push({ id: uid('t'), projectId, name: `Tim ${parsed.data.title}`, status: 'FORMING', createdAt: new Date().toISOString() })
      })
      return created[0] ? ok(created[0]) : fail('INTERNAL_ERROR', 'Proyek gagal dibuat.')
    },

    updateProject(projectId, patch) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const project = data.projects.find((p) => p.id === projectId)
      if (!project) return fail('NOT_FOUND', 'Proyek tidak ditemukan.')
      if (!canManageProject(currentUser, project)) return fail('FORBIDDEN', 'Hanya pemilik proyek yang bisa mengubahnya.')
      mutate((draft) => {
        const target = draft.projects.find((p) => p.id === projectId)
        if (target) Object.assign(target, patch)
      })
      return ok()
    },

    publishProject(projectId) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const project = data.projects.find((p) => p.id === projectId)
      if (!project) return fail('NOT_FOUND', 'Proyek tidak ditemukan.')
      if (!canManageProject(currentUser, project)) return fail('FORBIDDEN', 'Hanya pemilik proyek yang bisa mempublikasikan.')
      mutate((draft) => {
        const target = draft.projects.find((p) => p.id === projectId)
        if (target) target.status = 'OPEN'
      })
      return ok()
    },

    submitJoinRequest(projectId, roleId, message) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      if (!currentUser.emailVerified) return fail('EMAIL_NOT_VERIFIED', 'Verifikasi email terlebih dahulu.')
      const parsed = joinRequestSchema.safeParse({ roleId, message })
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali pengajuan.')
      const project = data.projects.find((p) => p.id === projectId)
      const role = data.projectRoles.find((r) => r.id === parsed.data.roleId)
      if (!project || !role || role.projectId !== projectId) return fail('VALIDATION_ERROR', 'Role tidak sesuai dengan proyek.')
      if (project.status !== 'OPEN') return fail('INVALID_STATE', 'Proyek tidak menerima pengajuan.')
      if (data.joinRequests.some((r) => r.userId === currentUser.id && r.roleId === role.id && r.status === 'PENDING')) {
        return fail('CONFLICT', 'Kamu sudah mengajukan diri ke role ini.')
      }
      const filled = data.teamMembers.filter((m) => m.roleId === role.id).length
      if (filled >= role.slots) return fail('CAPACITY_FULL', 'Slot role sudah penuh.')
      mutate((draft) => {
        draft.joinRequests.push({
          id: uid('jr'), projectId, roleId: role.id, userId: currentUser.id,
          message: parsed.data.message, status: 'PENDING', createdAt: new Date().toISOString(),
        })
        event(draft, 'JOIN_REQUEST', currentUser.id, projectId)
        notify(draft, project.organizerId, {
          type: 'JOIN_REQUEST_INCOMING',
          payload: { project: project.title, user: currentUser.name },
        })
      })
      return ok()
    },

    withdrawJoinRequest(requestId) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const request = data.joinRequests.find((r) => r.id === requestId)
      if (!request || request.userId !== currentUser.id) return fail('FORBIDDEN', 'Pengajuan bukan milikmu.')
      mutate((draft) => {
        const target = draft.joinRequests.find((r) => r.id === requestId)
        if (target) {
          target.status = 'WITHDRAWN'
          target.reviewedAt = new Date().toISOString()
        }
      })
      return ok()
    },

    reviewJoinRequest(requestId, approve) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const request = data.joinRequests.find((r) => r.id === requestId)
      if (!request) return fail('NOT_FOUND', 'Pengajuan tidak ditemukan.')
      if (!canReviewRequest(data, currentUser, request)) return fail('FORBIDDEN', 'Kamu tidak berhak mereview pengajuan ini.')
      if (request.status !== 'PENDING') return fail('INVALID_STATE', 'Pengajuan sudah direview.')
      const role = data.projectRoles.find((r) => r.id === request.roleId)
      const project = data.projects.find((p) => p.id === request.projectId)
      if (!role || !project || role.projectId !== project.id) return fail('VALIDATION_ERROR', 'Relasi proyek dan role tidak konsisten.')
      if (approve) {
        const roleFilled = data.teamMembers.filter((m) => m.roleId === role.id).length
        const projectFilled = new Set(
          data.teamMembers
            .filter((m) => data.teams.some((t) => t.id === m.teamId && t.projectId === project.id))
            .map((m) => m.userId),
        ).size
        if (roleFilled >= role.slots || projectFilled >= project.maxMembers) {
          return fail('CAPACITY_FULL', 'Kapasitas sudah penuh.')
        }
      }
      mutate((draft) => {
        const target = draft.joinRequests.find((r) => r.id === requestId)
        if (!target) return
        target.status = approve ? 'APPROVED' : 'REJECTED'
        target.reviewedAt = new Date().toISOString()
        if (approve) {
          let team = draft.teams.find((t) => t.projectId === project.id)
          if (!team) {
            team = { id: uid('t'), projectId: project.id, name: `Tim ${project.title}`, status: 'FORMING', createdAt: new Date().toISOString() }
            draft.teams.push(team)
          }
          if (!draft.teamMembers.some((m) => m.teamId === team!.id && m.userId === request.userId)) {
            draft.teamMembers.push({
              id: uid('tm'), teamId: team.id, userId: request.userId, roleId: role.id,
              joinedAt: new Date().toISOString(),
            })
          }
          if (draft.projects.find((p) => p.id === project.id)?.status === 'OPEN') {
            const targetProject = draft.projects.find((p) => p.id === project.id)
            if (targetProject) targetProject.status = 'IN_PROGRESS'
          }
          event(draft, 'TEAM_JOINED', request.userId, team.id)
        }
        notify(draft, request.userId, {
          type: approve ? 'JOIN_REQUEST_APPROVED' : 'JOIN_REQUEST_REJECTED',
          payload: { project: project.title },
        })
      })
      return ok()
    },

    createTask(projectId, input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      if (!canAccessWorkspace(data, currentUser, projectId)) return fail('FORBIDDEN', 'Kamu tidak memiliki akses workspace ini.')
      const parsed = taskSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali task.')
      const team = data.teams.find((t) => t.projectId === projectId)
      if (parsed.data.assignedTo && !data.teamMembers.some((m) => m.userId === parsed.data.assignedTo && (team ? m.teamId === team.id : false))) {
        return fail('VALIDATION_ERROR', 'Assignee harus anggota tim.')
      }
      mutate((draft) => {
        const task: Task = {
          id: uid('task'), projectId, teamId: team?.id, title: parsed.data.title,
          description: parsed.data.description, status: 'TODO', assignedTo: parsed.data.assignedTo || undefined,
          dueAt: parsed.data.dueAt || undefined, createdAt: new Date().toISOString(),
        }
        draft.tasks.push(task)
        if (task.assignedTo && task.assignedTo !== currentUser.id) {
          notify(draft, task.assignedTo, { type: 'TASK_ASSIGNED', payload: { task: task.title } })
        }
      })
      return ok()
    },

    updateTaskStatus(taskId, status) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const task = data.tasks.find((t) => t.id === taskId)
      if (!task) return fail('NOT_FOUND', 'Task tidak ditemukan.')
      if (!canManageTask(data, currentUser, task)) return fail('FORBIDDEN', 'Kamu tidak bisa mengubah task ini.')
      if (!canTransitionTask(task.status, status)) return fail('INVALID_STATE', 'Perubahan status tidak valid.')
      mutate((draft) => {
        const target = draft.tasks.find((t) => t.id === taskId)
        if (!target) return
        target.status = status
        if (status === 'DONE') target.completedAt = new Date().toISOString()
        else target.completedAt = undefined
        if (status === 'DONE') event(draft, 'TASK_COMPLETED', currentUser.id, taskId)
      })
      return ok()
    },

    assignTask(taskId, assignedTo) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const task = data.tasks.find((t) => t.id === taskId)
      if (!task) return fail('NOT_FOUND', 'Task tidak ditemukan.')
      const project = data.projects.find((p) => p.id === task.projectId)
      if (!canManageProject(currentUser, project ?? ({} as Project))) return fail('FORBIDDEN', 'Hanya organizer yang bisa menugaskan task.')
      const assignee = assignedTo ? data.users.find((u) => u.id === assignedTo) : null
      if (assignedTo && (!assignee || !canAccessWorkspace(data, assignee, task.projectId))) {
        return fail('VALIDATION_ERROR', 'Assignee harus anggota tim proyek ini.')
      }
      mutate((draft) => {
        const target = draft.tasks.find((t) => t.id === taskId)
        if (!target) return
        target.assignedTo = assignedTo || undefined
        if (assignedTo && assignedTo !== currentUser.id) {
          notify(draft, assignedTo, { type: 'TASK_ASSIGNED', payload: { task: target.title } })
        }
      })
      return ok()
    },

    addEvidence(taskId, input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const task = data.tasks.find((t) => t.id === taskId)
      if (!task) return fail('NOT_FOUND', 'Task tidak ditemukan.')
      if (!canAccessWorkspace(data, currentUser, task.projectId)) return fail('FORBIDDEN', 'Kamu tidak memiliki akses ke task ini.')
      if (input.file && input.file.size > MAX_EVIDENCE_BYTES) return fail('VALIDATION_ERROR', 'Ukuran file maksimal 2 MB.')
      const parsed = evidenceSchema.safeParse({
        type: input.type,
        url: input.type === 'LINK' ? input.url : undefined,
        description: input.type === 'TEXT' || input.type === 'FILE' ? input.description || input.file?.name : undefined,
        fileName: input.file?.name,
        fileSize: input.file?.size,
      })
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Lengkapi field sesuai tipe bukti.')
      mutate((draft) => {
        const evidence: Evidence = {
          id: uid('ev'), taskId, userId: currentUser.id, type: input.type,
          url: parsed.data.url, description: parsed.data.description,
          filePath: input.file ? `local://${input.file.name}` : undefined,
          fileName: input.file?.name, createdAt: new Date().toISOString(), isPublic: input.isPublic,
        }
        draft.evidence.push(evidence)
        event(draft, 'EVIDENCE_ADDED', currentUser.id, evidence.id)
      })
      return ok()
    },

    createPortfolio(input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const parsed = portfolioSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali entri portfolio.')
      const created: PortfolioEntry[] = []
      mutate((draft) => {
        const entryId = uid('pf')
        const slug = reseedSlug(`${currentUser.name}-${parsed.data.title}`, draft.portfolio.map((p) => p.publicSlug))
        const entry: PortfolioEntry = {
          id: entryId, userId: currentUser.id, title: parsed.data.title, description: parsed.data.description,
          taskId: parsed.data.taskId || undefined, evidenceId: parsed.data.evidenceId || undefined,
          publicSlug: slug, createdAt: new Date().toISOString(),
        }
        draft.portfolio.push(entry)
        created.push(entry)
      })
      return created[0] ? ok(created[0]) : fail('INTERNAL_ERROR', 'Entri gagal dibuat.')
    },

    updatePortfolio(entryId, input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const entry = data.portfolio.find((p) => p.id === entryId)
      if (!entry || entry.userId !== currentUser.id) return fail('FORBIDDEN', 'Entri bukan milikmu.')
      const parsed = portfolioSchema.safeParse(input)
      if (!parsed.success) return fail('VALIDATION_ERROR', 'Periksa kembali entri portfolio.')
      mutate((draft) => {
        const target = draft.portfolio.find((p) => p.id === entryId)
        if (target) Object.assign(target, parsed.data)
      })
      return ok()
    },

    publishPortfolio(entryId) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk terlebih dahulu.')
      const entry = data.portfolio.find((p) => p.id === entryId)
      if (!entry || entry.userId !== currentUser.id) return fail('FORBIDDEN', 'Entri bukan milikmu.')
      if (entry.publishedAt) return fail('INVALID_STATE', 'Entri sudah dipublikasikan.')
      mutate((draft) => {
        const target = draft.portfolio.find((p) => p.id === entryId)
        if (!target) return
        target.publishedAt = new Date().toISOString()
        target.publicSlug = reseedSlug(`${currentUser.name}-${target.title}`, draft.portfolio.filter((p) => p.id !== entryId).map((p) => p.publicSlug))
        event(draft, 'PORTFOLIO_PUBLISHED', currentUser.id, entryId)
      })
      return ok()
    },

    createCommunity(input) {
      if (!currentUser || currentUser.role === 'STUDENT') return fail('FORBIDDEN', 'Hanya organizer/admin yang bisa membuat komunitas.')
      if (!input.name.trim()) return fail('VALIDATION_ERROR', 'Nama komunitas wajib diisi.')
      mutate((draft) => {
        const community: Community = {
          id: uid('c'), name: input.name.trim(), description: input.description.trim(),
          campus: input.campus.trim(), organizerId: currentUser.id,
        }
        draft.communities.push(community)
      })
      return ok()
    },

    markNotificationRead(id) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk.')
      mutate((draft) => {
        const target = draft.notifications.find((n) => n.id === id && n.userId === currentUser.id)
        if (target) target.readAt = new Date().toISOString()
      })
      return ok()
    },

    markAllNotificationsRead() {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Silakan masuk.')
      mutate((draft) => {
        draft.notifications.forEach((n) => {
          if (n.userId === currentUser.id) n.readAt = new Date().toISOString()
        })
      })
      return ok()
    },

    trackEvent(eventType, entityId, metadata) {
      if (!currentUser) return
      mutate((draft) => event(draft, eventType, currentUser.id, entityId, metadata))
    },

    completeLearningModule(moduleId, answers) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Masuk untuk menyimpan progres belajarmu.')
      const module = data.learningModules.find((item) => item.id === moduleId)
      const track = data.learningTracks.find((item) => item.id === module?.trackId)
      if (!module || !track) return fail('NOT_FOUND', 'Modul tidak ditemukan.')
      const completed = completedModuleIds(data.learningProgress, currentUser.id)
      if (completed.has(moduleId)) return fail('INVALID_STATE', 'Modul ini sudah selesai.')
      if (!isModuleUnlocked(track, moduleId, completed)) return fail('LOCKED', 'Selesaikan modul sebelumnya terlebih dahulu.')
      const result = quizResult(module, answers)
      if (!result.passed) return fail('QUIZ_FAILED', `Nilai kuis ${result.score}%. Minimal 70% untuk lulus.`)
      mutate((draft) => {
        draft.learningProgress.push({
          userId: currentUser.id, moduleId, quizScore: result.score, completedAt: new Date().toISOString(),
        })
        module.skillIds.forEach((skillId) => {
          if (!draft.userSkills.some((skill) => skill.userId === currentUser.id && skill.skillId === skillId)) {
            draft.userSkills.push({ userId: currentUser.id, skillId, level: 'INTERMEDIATE', source: 'LEARNING' })
          }
        })
      })
      return ok({ score: result.score })
    },

    createForumThread(input) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Masuk untuk membuka diskusi baru.')
      if (!input.title.trim() || !input.body.trim()) return fail('VALIDATION_ERROR', 'Judul dan isi diskusi wajib diisi.')
      if (!data.forumCategories.some((category) => category.id === input.categoryId)) return fail('VALIDATION_ERROR', 'Kategori tidak valid.')
      const created: ForumThread[] = []
      mutate((draft) => {
        const thread: ForumThread = {
          id: uid('ft'), categoryId: input.categoryId, projectId: input.projectId, authorId: currentUser.id,
          title: input.title.trim(), body: input.body.trim(), tags: input.tags.map((tag) => tag.trim()).filter(Boolean).slice(0, 3),
          createdAt: new Date().toISOString(),
        }
        draft.forumThreads.unshift(thread)
        created.push(thread)
      })
      return created[0] ? ok(created[0]) : fail('INTERNAL_ERROR', 'Diskusi gagal dibuat.')
    },

    createForumReply(threadId, body) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Masuk untuk membalas diskusi.')
      if (!body.trim()) return fail('VALIDATION_ERROR', 'Balasan tidak boleh kosong.')
      if (!data.forumThreads.some((thread) => thread.id === threadId)) return fail('NOT_FOUND', 'Diskusi tidak ditemukan.')
      const created: ForumReply[] = []
      mutate((draft) => {
        const reply: ForumReply = {
          id: uid('fr'), threadId, authorId: currentUser.id, body: body.trim(), likes: [],
          createdAt: new Date().toISOString(),
        }
        draft.forumReplies.push(reply)
        created.push(reply)
      })
      return created[0] ? ok(created[0]) : fail('INTERNAL_ERROR', 'Balasan gagal dikirim.')
    },

    toggleForumReplyLike(replyId) {
      if (!currentUser) return fail('UNAUTHENTICATED', 'Masuk untuk menyukai balasan.')
      if (!data.forumReplies.some((reply) => reply.id === replyId)) return fail('NOT_FOUND', 'Balasan tidak ditemukan.')
      mutate((draft) => {
        const reply = draft.forumReplies.find((item) => item.id === replyId)
        if (!reply) return
        reply.likes = reply.likes.includes(currentUser.id)
          ? reply.likes.filter((id) => id !== currentUser.id)
          : [...reply.likes, currentUser.id]
      })
      return ok()
    },

    resetDemo() {
      setData(recomputeMatching(createSeedData()))
      setSession(null)
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(SESSION_KEY)
    },
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export function matchScoreFor(data: AppData, userId: string | undefined, entityType: 'PROJECT' | 'TEAM', entityId: string) {
  if (!userId) return undefined
  return data.matchingScores.find((s) => s.userId === userId && s.entityType === entityType && s.entityId === entityId)
}

export function projectRolesFor(data: AppData, projectId: string) {
  return data.projectRoles.filter((r) => r.projectId === projectId)
}

export function skillsForRole(data: AppData, roleId: string) {
  const ids = data.roleSkills.filter((r) => r.roleId === roleId)
  return ids.map((rs) => ({ skill: data.skills.find((s) => s.id === rs.skillId), weight: rs.weight })).filter((r) => r.skill)
}
