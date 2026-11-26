export type ID = string

export type UserRole = 'STUDENT' | 'ORGANIZER' | 'ADMIN'
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
export type ProjectStatus = 'DRAFT' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED'
export type TeamStatus = 'FORMING' | 'ACTIVE' | 'COMPLETED' | 'DISBANDED'
export type JoinRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN'
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE'
export type EvidenceType = 'LINK' | 'FILE' | 'TEXT'
export type CommunicationPreference = 'CHAT' | 'VIDEO_CALL' | 'ASYNC' | 'IN_PERSON'
export type DayOfWeek = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN'
export type MetricEventType =
  | 'PROJECT_VIEW'
  | 'PROJECT_SAVE'
  | 'JOIN_REQUEST'
  | 'TEAM_JOINED'
  | 'TASK_COMPLETED'
  | 'EVIDENCE_ADDED'
  | 'PORTFOLIO_PUBLISHED'
  | 'ASSESSMENT_SUBMITTED'
export type MatchEntityType = 'PROJECT' | 'TEAM'
export type NotificationType =
  | 'JOIN_REQUEST_INCOMING'
  | 'JOIN_REQUEST_APPROVED'
  | 'JOIN_REQUEST_REJECTED'
  | 'TASK_ASSIGNED'
  | 'PROJECT_PUBLISHED'
  | 'SYSTEM'

export interface User {
  id: ID
  email: string
  name: string
  role: UserRole
  campus: string
  major: string
  semester: number
  bio: string
  avatarUrl?: string
  communicationPref: CommunicationPreference
  emailVerified: boolean
  createdAt: string
}

export interface Skill {
  id: ID
  slug: string
  name: string
  category: 'design' | 'engineering' | 'data' | 'communication' | 'business'
}

export interface CareerInterest {
  id: ID
  slug: string
  name: string
  description?: string
}

export interface Community {
  id: ID
  name: string
  description: string
  campus: string
  organizerId: ID
}

export interface Availability {
  id: ID
  dayOfWeek: DayOfWeek
  startMinute: number
  endMinute: number
  timezone: string
}

export interface AssessmentInterest {
  interestId: ID
  weight: number
}

export interface AssessmentSkill {
  skillId: ID
  level: SkillLevel
}

export interface Assessment {
  id: ID
  userId: ID
  version: number
  submittedAt: string
  interests: AssessmentInterest[]
  skills: AssessmentSkill[]
  availability: Availability[]
  communicationPref: CommunicationPreference
  bio: string
}

export interface UserSkill {
  userId: ID
  skillId: ID
  level: SkillLevel
  source: 'ASSESSMENT' | 'MANUAL' | 'PORTFOLIO' | 'LEARNING'
}

export interface LocalizedText {
  id: string
  en: string
}

export interface QuizQuestion {
  id: string
  prompt: LocalizedText
  options: LocalizedText[]
  correctIndex: number
  explanation: LocalizedText
}

export interface LearningModule {
  id: string
  trackId: string
  title: LocalizedText
  summary: LocalizedText
  reading: LocalizedText[]
  skillIds: ID[]
  minutes: number
  quiz: QuizQuestion[]
}

export interface LearningTrack {
  id: string
  slug: string
  title: LocalizedText
  summary: LocalizedText
  category: Skill['category']
  level: SkillLevel
  skillIds: ID[]
  moduleIds: ID[]
}

export interface LearningProgress {
  userId: ID
  moduleId: ID
  quizScore: number
  completedAt: string
}

export interface ForumCategory {
  id: string
  name: LocalizedText
  description: LocalizedText
}

export interface ForumThread {
  id: string
  categoryId: string
  projectId?: ID
  authorId: ID
  title: string
  body: string
  tags: string[]
  createdAt: string
  pinned?: boolean
}

export interface ForumReply {
  id: string
  threadId: string
  authorId: ID
  body: string
  likes: ID[]
  createdAt: string
}

export interface Project {
  id: ID
  slug: string
  title: string
  summary: string
  brief: string
  status: ProjectStatus
  startDate?: string
  endDate?: string
  maxMembers: number
  communityId?: ID
  organizerId: ID
  createdAt: string
  durationWeeks?: number
  interestIds?: ID[]
}

export interface ProjectRole {
  id: ID
  projectId: ID
  title: string
  description: string
  slots: number
}

export interface ProjectRoleSkill {
  roleId: ID
  skillId: ID
  weight: number
}

export interface Team {
  id: ID
  projectId: ID
  name: string
  status: TeamStatus
  createdAt: string
}

export interface TeamMember {
  id: ID
  teamId: ID
  userId: ID
  roleId: ID
  joinedAt: string
}

export interface JoinRequest {
  id: ID
  projectId: ID
  roleId: ID
  userId: ID
  message: string
  status: JoinRequestStatus
  createdAt: string
  reviewedAt?: string
}

export interface Task {
  id: ID
  projectId: ID
  teamId?: ID
  title: string
  description: string
  status: TaskStatus
  assignedTo?: ID
  dueAt?: string
  completedAt?: string
  createdAt: string
}

export interface Evidence {
  id: ID
  taskId: ID
  userId: ID
  type: EvidenceType
  url?: string
  filePath?: string
  fileName?: string
  description?: string
  createdAt: string
  isPublic: boolean
}

export interface PortfolioEntry {
  id: ID
  userId: ID
  taskId?: ID
  evidenceId?: ID
  title: string
  description: string
  publicSlug: string
  publishedAt?: string
  createdAt: string
}

export interface AppNotification {
  id: ID
  userId: ID
  type: NotificationType
  payload: Record<string, string>
  readAt?: string
  createdAt: string
}

export interface MetricEvent {
  id: ID
  userId?: ID
  eventType: MetricEventType
  entityId?: ID
  metadata?: Record<string, string | number | boolean>
  createdAt: string
}

export interface MatchingScore {
  id: ID
  userId: ID
  entityType: MatchEntityType
  entityId: ID
  score: number
  reasons: string[]
  computedAt: string
}

export interface Credential {
  userId: ID
  passwordHash: string
}

export interface VerificationToken {
  token: string
  userId: ID
  expiresAt: string
  verifiedAt?: string
}

export interface AppData {
  users: User[]
  credentials: Credential[]
  verificationTokens: VerificationToken[]
  skills: Skill[]
  interests: CareerInterest[]
  communities: Community[]
  assessments: Assessment[]
  userSkills: UserSkill[]
  projects: Project[]
  projectRoles: ProjectRole[]
  roleSkills: ProjectRoleSkill[]
  teams: Team[]
  teamMembers: TeamMember[]
  joinRequests: JoinRequest[]
  tasks: Task[]
  evidence: Evidence[]
  portfolio: PortfolioEntry[]
  notifications: AppNotification[]
  metricEvents: MetricEvent[]
  matchingScores: MatchingScore[]
  learningTracks: LearningTrack[]
  learningModules: LearningModule[]
  learningProgress: LearningProgress[]
  forumCategories: ForumCategory[]
  forumThreads: ForumThread[]
  forumReplies: ForumReply[]
}

export interface Session {
  userId: ID
  createdAt: string
}

export interface ActionResult<T = unknown> {
  success: boolean
  data?: T
  error?: { code: string; message: string }
}
