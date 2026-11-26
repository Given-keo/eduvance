import { clamp } from '../utils'
import { LEVEL_SCORE } from '../constants'
import type {
  Assessment,
  CommunicationPreference,
  MatchingScore,
  Project,
  ProjectRole,
  ProjectRoleSkill,
  Team,
  TeamMember,
  User,
  UserSkill,
} from '../types'

/**
 * Pure, unit-testable matching functions.
 * No database calls, no React, no side effects.
 *
 * Weights follow the source specification exactly:
 *   project = 0.35 skill + 0.25 interest + 0.25 availability + 0.15 role
 *   team    = 0.40 complementary skill + 0.30 availability + 0.20 role need + 0.10 communication
 */

export const PROJECT_WEIGHTS = {
  skillFit: 0.35,
  interestFit: 0.25,
  availabilityFit: 0.25,
  roleFit: 0.15,
} as const

export const TEAM_WEIGHTS = {
  complementarySkillFit: 0.4,
  availabilityOverlap: 0.3,
  roleNeedsFulfilled: 0.2,
  communicationPrefMatch: 0.1,
} as const

/** Demo assumption (D-07): no explicit project window in the source data. */
export const DEFAULT_PROJECT_WINDOW = { start: 18 * 60, end: 21 * 60, timezone: 'Asia/Jakarta' }

export interface ProjectMatchInput {
  user: User
  assessment?: Assessment
  userSkills: UserSkill[]
  project: Project
  roles: ProjectRole[]
  roleSkills: ProjectRoleSkill[]
  projectInterestIds?: string[]
}

export interface ProjectMatchResult {
  score: number
  components: {
    skillFit: number
    interestFit: number
    availabilityFit: number
    roleFit: number
  }
  reasons: string[]
}

export interface TeamMatchInput {
  user: User
  assessment?: Assessment
  userSkills: UserSkill[]
  team: Team
  members: TeamMember[]
  allUsers: User[]
  allUserSkills: UserSkill[]
  allAssessments: Assessment[]
  roles: ProjectRole[]
}

export interface TeamMatchResult {
  score: number
  components: {
    complementarySkillFit: number
    availabilityOverlap: number
    roleNeedsFulfilled: number
    communicationPrefMatch: number
  }
  reasons: string[]
}

function skillLevelMap(skills: UserSkill[], userId: string) {
  return new Map(
    skills.filter((s) => s.userId === userId).map((s) => [s.skillId, LEVEL_SCORE[s.level]]),
  )
}

function roleSkillFit(roleId: string, roleSkills: ProjectRoleSkill[], userLevels: Map<string, number>) {
  const requirements = roleSkills.filter((r) => r.roleId === roleId)
  if (requirements.length === 0) return 0
  const totalWeight = requirements.reduce((sum, r) => sum + r.weight, 0)
  const earned = requirements.reduce((sum, r) => sum + (userLevels.get(r.skillId) ?? 0) * r.weight, 0)
  return clamp(earned / totalWeight)
}

function overlapMinutes(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
) {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart))
}

function availabilityFit(assessment: Assessment | undefined, window = DEFAULT_PROJECT_WINDOW) {
  if (!assessment || assessment.availability.length === 0) return 0
  const relevant = assessment.availability.filter(
    (slot) => slot.timezone === window.timezone && slot.endMinute > slot.startMinute,
  )
  if (relevant.length === 0) return 0
  const total = relevant.reduce(
    (sum, slot) => sum + overlapMinutes(slot.startMinute, slot.endMinute, window.start, window.end),
    0,
  )
  const possible = relevant.reduce((sum, slot) => {
    const duration = slot.endMinute - slot.startMinute
    return sum + Math.max(duration, 1)
  }, 0)
  return clamp(total / possible)
}

export function scoreProject(input: ProjectMatchInput): ProjectMatchResult {
  const userLevels = skillLevelMap(input.userSkills, input.user.id)

  const roleFits = input.roles.map((role) => ({
    role,
    fit: roleSkillFit(role.id, input.roleSkills, userLevels),
  }))
  const bestRole = roleFits.reduce(
    (best, current) => (current.fit > best.fit ? current : best),
    { role: undefined as ProjectRole | undefined, fit: 0 },
  )
  const skillFit = bestRole.fit
  const availableRole = roleFits.find((r) => r.role.slots > 0 && r.fit > 0)

  const interestScores = input.assessment?.interests ?? []
  const wanted = new Set(input.projectInterestIds ?? [])
  const totalInterestWeight = interestScores.reduce((sum, i) => sum + i.weight, 0)
  const interestFit =
    wanted.size > 0 && totalInterestWeight > 0
      ? clamp(
          interestScores
            .filter((i) => wanted.has(i.interestId))
            .reduce((sum, i) => sum + i.weight, 0) / totalInterestWeight,
        )
      : 0

  const availability = availabilityFit(input.assessment)
  const roleFit = availableRole ? clamp(bestRole.fit * 0.7 + 0.3) : 0

  const score =
    (PROJECT_WEIGHTS.skillFit * skillFit +
      PROJECT_WEIGHTS.interestFit * interestFit +
      PROJECT_WEIGHTS.availabilityFit * availability +
      PROJECT_WEIGHTS.roleFit * roleFit) *
    100

  const reasons: string[] = []
  if (skillFit >= 0.5) reasons.push(`skill_fit:${Math.round(skillFit * 100)}`)
  if (interestFit >= 0.5) reasons.push(`interest_fit:${Math.round(interestFit * 100)}`)
  if (availability >= 0.5) reasons.push(`availability_fit:${Math.round(availability * 100)}`)
  if (roleFit >= 0.5 && bestRole.role) reasons.push(`role_fit:${bestRole.role.title}`)

  return {
    score: Math.round(clamp(score / 100) * 1000) / 10,
    components: { skillFit, interestFit, availabilityFit: availability, roleFit },
    reasons,
  }
}

function communicationMatch(
  userPref: CommunicationPreference,
  memberPrefs: CommunicationPreference[],
) {
  if (memberPrefs.length === 0) return 1
  const same = memberPrefs.filter((p) => p === userPref).length
  return clamp(0.5 + (same / memberPrefs.length) * 0.5)
}

export function scoreTeam(input: TeamMatchInput): TeamMatchResult {
  const memberIds = new Set(input.members.map((m) => m.userId))
  const memberSkills = new Set(
    input.allUserSkills.filter((s) => memberIds.has(s.userId)).map((s) => s.skillId),
  )
  const mySkills = input.allUserSkills.filter((s) => s.userId === input.user.id)
  const missing = mySkills.filter((s) => !memberSkills.has(s.skillId))
  const complementarySkillFit =
    mySkills.length === 0 ? 0 : clamp(missing.length / mySkills.length)

  const members = input.allUsers.filter((u) => memberIds.has(u.id))
  const ownAvailability = input.assessment?.availability ?? []
  let overlap = 0
  if (members.length > 0 && ownAvailability.length > 0) {
    const memberOverlaps = members.map((member) => {
      const memberSlots =
        input.allAssessments.find((a) => a.userId === member.id)?.availability ?? []
      if (memberSlots.length === 0) return 0
      const best = ownAvailability.reduce((max, own) => {
        const candidate = memberSlots.reduce((sum, slot) => {
          if (slot.timezone !== own.timezone) return sum
          return sum + overlapMinutes(own.startMinute, own.endMinute, slot.startMinute, slot.endMinute)
        }, 0)
        return Math.max(max, candidate)
      }, 0)
      return clamp(best / 180)
    })
    overlap = memberOverlaps.reduce((sum, value) => sum + value, 0) / memberOverlaps.length
  } else if (members.length === 0) {
    overlap = availabilityFit(input.assessment)
  }

  const filledRoles = new Set(input.members.map((m) => m.roleId))
  const roleNeedsFulfilled =
    input.roles.length === 0 ? 0 : clamp(filledRoles.size / input.roles.length)

  const memberPrefs = members.map((m) => m.communicationPref)
  const communication = communicationMatch(input.user.communicationPref, memberPrefs)

  const score =
    (TEAM_WEIGHTS.complementarySkillFit * complementarySkillFit +
      TEAM_WEIGHTS.availabilityOverlap * overlap +
      TEAM_WEIGHTS.roleNeedsFulfilled * roleNeedsFulfilled +
      TEAM_WEIGHTS.communicationPrefMatch * communication) *
    100

  const reasons: string[] = []
  if (complementarySkillFit >= 0.5) reasons.push(`complementary_skill:${Math.round(complementarySkillFit * 100)}`)
  if (overlap >= 0.5) reasons.push(`availability_overlap:${Math.round(overlap * 100)}`)
  if (roleNeedsFulfilled >= 0.5) reasons.push(`role_needs:${Math.round(roleNeedsFulfilled * 100)}`)
  if (communication >= 0.75) reasons.push('communication_match')

  return {
    score: Math.round(clamp(score / 100) * 1000) / 10,
    components: { complementarySkillFit, availabilityOverlap: overlap, roleNeedsFulfilled, communicationPrefMatch: communication },
    reasons,
  }
}

export function makeMatchingScore(
  userId: string,
  entityType: 'PROJECT' | 'TEAM',
  entityId: string,
  result: { score: number; reasons: string[] },
): MatchingScore {
  return {
    id: `match_${userId}_${entityType}_${entityId}`,
    userId,
    entityType,
    entityId,
    score: result.score,
    reasons: result.reasons,
    computedAt: new Date().toISOString(),
  }
}
