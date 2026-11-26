import { z } from 'zod'
import {
  ALLOWED_EMAIL_DOMAINS,
  LEVELS,
  MAX_EVIDENCE_BYTES,
  MAX_INTERESTS,
  SEMESTER_MAX,
  SEMESTER_MIN,
} from '../constants'

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .refine(
    (email) => ALLOWED_EMAIL_DOMAINS.some((domain) => email.endsWith(`.${domain}`) || email.endsWith(`@${domain}`)),
    'CAMPUS_EMAIL_REQUIRED',
  )

export const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: emailSchema,
  password: z.string().min(6),
  campus: z.string().trim().min(2),
  major: z.string().trim().min(2),
  semester: z.number().int().min(SEMESTER_MIN).max(SEMESTER_MAX),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
})

export const assessmentSchema = z
  .object({
    interests: z
      .array(z.object({ interestId: z.string(), weight: z.number().int().min(1).max(5) }))
      .min(1)
      .max(MAX_INTERESTS)
      .refine((items) => new Set(items.map((i) => i.interestId)).size === items.length),
    skills: z
      .array(z.object({ skillId: z.string(), level: z.enum(LEVELS) }))
      .min(1)
      .refine((items) => new Set(items.map((i) => i.skillId)).size === items.length),
    availability: z
      .array(
        z.object({
          id: z.string(),
          dayOfWeek: z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']),
          startMinute: z.number().int().min(0),
          endMinute: z.number().int().max(1440),
          timezone: z.string().min(1),
        }),
      )
      .min(1)
      .refine((items) => items.every((item) => item.startMinute < item.endMinute)),
    communicationPref: z.enum(['CHAT', 'VIDEO_CALL', 'ASYNC', 'IN_PERSON']),
    bio: z.string().max(500),
  })

export const projectSchema = z.object({
  title: z.string().trim().min(3),
  summary: z.string().trim().min(10),
  brief: z.string().trim().min(20),
  maxMembers: z.number().int().min(1).max(50),
  communityId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  interestIds: z.array(z.string()).max(3).optional(),
  roles: z
    .array(
      z.object({
        title: z.string().trim().min(2),
        description: z.string().trim().default(''),
        slots: z.number().int().min(1).max(20),
        skills: z.array(z.object({ skillId: z.string(), weight: z.number().int().min(1).max(5) })),
      }),
    )
    .min(1),
})

export const joinRequestSchema = z.object({
  roleId: z.string().min(1),
  message: z.string().max(500).default(''),
})

export const taskSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().max(1000).default(''),
  assignedTo: z.string().optional(),
  dueAt: z.string().optional(),
})

export const evidenceSchema = z
  .object({
    type: z.enum(['LINK', 'FILE', 'TEXT']),
    url: z.string().url().optional(),
    description: z.string().min(1).optional(),
    fileName: z.string().optional(),
    fileSize: z.number().max(MAX_EVIDENCE_BYTES).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.type === 'LINK' && !value.url) {
      ctx.addIssue({ code: 'custom', message: 'URL_REQUIRED' })
    }
    if (value.type === 'TEXT' && !value.description) {
      ctx.addIssue({ code: 'custom', message: 'DESCRIPTION_REQUIRED' })
    }
    if (value.type === 'FILE' && (!value.fileName || !value.fileSize)) {
      ctx.addIssue({ code: 'custom', message: 'FILE_REQUIRED' })
    }
  })

export const portfolioSchema = z.object({
  title: z.string().trim().min(3),
  description: z.string().trim().min(10),
  taskId: z.string().optional(),
  evidenceId: z.string().optional(),
})

export const profileSchema = z.object({
  name: z.string().trim().min(2),
  campus: z.string().trim().min(2),
  major: z.string().trim().min(2),
  semester: z.number().int().min(SEMESTER_MIN).max(SEMESTER_MAX),
  bio: z.string().max(500),
  communicationPref: z.enum(['CHAT', 'VIDEO_CALL', 'ASYNC', 'IN_PERSON']),
})

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? 'VALIDATION_ERROR'
}
