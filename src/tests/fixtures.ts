import type {
  AppData,
  AppNotification,
  Assessment,
  CareerInterest,
  Evidence,
  JoinRequest,
  MetricEvent,
  PortfolioEntry,
  Project,
  ProjectRole,
  ProjectRoleSkill,
  Skill,
  Task,
  Team,
  TeamMember,
  User,
  UserSkill,
} from '@/lib/types'

export const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 'u1',
  email: 'rani@eduvance.ac.id',
  name: 'Rani',
  role: 'STUDENT',
  campus: 'Universitas Contoh',
  major: 'Informatika',
  semester: 4,
  bio: '',
  communicationPref: 'CHAT',
  emailVerified: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const makeSkill = (id: string, category: Skill['category'] = 'engineering'): Skill => ({
  id,
  slug: id,
  name: id,
  category,
})

export const makeInterest = (id: string): CareerInterest => ({ id, slug: id, name: id })

export const makeUserSkill = (userId: string, skillId: string, level: UserSkill['level'] = 'EXPERT'): UserSkill => ({
  userId,
  skillId,
  level,
  source: 'ASSESSMENT',
})

const eveningSlot = {
  id: 'av1',
  dayOfWeek: 'MON' as const,
  startMinute: 18 * 60,
  endMinute: 21 * 60,
  timezone: 'Asia/Jakarta',
}

export const makeAssessment = (overrides: Partial<Assessment> = {}): Assessment => ({
  id: 'ass1',
  userId: 'u1',
  version: 1,
  submittedAt: '2026-01-02T00:00:00.000Z',
  interests: [],
  skills: [],
  availability: [eveningSlot],
  communicationPref: 'CHAT',
  bio: '',
  ...overrides,
})

export const makeProject = (overrides: Partial<Project> = {}): Project => ({
  id: 'p1',
  slug: 'kampus-connect',
  title: 'Kampus Connect',
  summary: 'Portal kampus mahasiswa',
  brief: 'Membangun portal kampus yang bermanfaat bagi mahasiswa.',
  status: 'OPEN',
  maxMembers: 4,
  organizerId: 'organizer',
  createdAt: '2026-01-01T00:00:00.000Z',
  interestIds: ['in_fe'],
  ...overrides,
})

export const makeRole = (overrides: Partial<ProjectRole> = {}): ProjectRole => ({
  id: 'role1',
  projectId: 'p1',
  title: 'Frontend Developer',
  description: 'Membangun antarmuka',
  slots: 1,
  ...overrides,
})

export const makeRoleSkill = (roleId: string, skillId: string, weight = 1): ProjectRoleSkill => ({
  roleId,
  skillId,
  weight,
})

export const makeTeam = (overrides: Partial<Team> = {}): Team => ({
  id: 't1',
  projectId: 'p1',
  name: 'Tim Kampus Connect',
  status: 'FORMING',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const makeMember = (overrides: Partial<TeamMember> = {}): TeamMember => ({
  id: 'tm1',
  teamId: 't1',
  userId: 'u2',
  roleId: 'role1',
  joinedAt: '2026-01-03T00:00:00.000Z',
  ...overrides,
})

export const makeJoinRequest = (overrides: Partial<JoinRequest> = {}): JoinRequest => ({
  id: 'jr1',
  projectId: 'p1',
  roleId: 'role1',
  userId: 'u1',
  message: '',
  status: 'PENDING',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'task1',
  projectId: 'p1',
  teamId: 't1',
  title: 'Rancang wireframe',
  description: '',
  status: 'TODO',
  assignedTo: 'u1',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const makeEvidence = (overrides: Partial<Evidence> = {}): Evidence => ({
  id: 'ev1',
  taskId: 'task1',
  userId: 'u1',
  type: 'LINK',
  url: 'https://example.com/demo',
  description: 'Demo deliverable',
  createdAt: '2026-01-01T00:00:00.000Z',
  isPublic: true,
  ...overrides,
})

export const makePortfolioEntry = (overrides: Partial<PortfolioEntry> = {}): PortfolioEntry => ({
  id: 'pf1',
  userId: 'u1',
  taskId: 'task1',
  evidenceId: 'ev1',
  title: 'Portal Kampus',
  description: 'Deskripsi portofolio yang cukup panjang.',
  publicSlug: 'rani-portal-kampus',
  publishedAt: '2026-01-05T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const makeMetricEvent = (overrides: Partial<MetricEvent> = {}): MetricEvent => ({
  id: 'me1',
  userId: 'u1',
  eventType: 'PROJECT_VIEW',
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const makeNotification = (overrides: Partial<AppNotification> = {}): AppNotification => ({
  id: 'n1',
  userId: 'u1',
  type: 'SYSTEM',
  payload: {},
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
})

export const emptyData = (): AppData => ({
  users: [],
  credentials: [],
  verificationTokens: [],
  skills: [],
  interests: [],
  communities: [],
  assessments: [],
  userSkills: [],
  projects: [],
  projectRoles: [],
  roleSkills: [],
  teams: [],
  teamMembers: [],
  joinRequests: [],
  tasks: [],
  evidence: [],
  portfolio: [],
  notifications: [],
  metricEvents: [],
  matchingScores: [],
  learningTracks: [],
  learningModules: [],
  learningProgress: [],
  forumCategories: [],
  forumThreads: [],
  forumReplies: [],
})
