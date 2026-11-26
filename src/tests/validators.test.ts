import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import {
  assessmentSchema,
  emailSchema,
  evidenceSchema,
  firstIssue,
  portfolioSchema,
  profileSchema,
  projectSchema,
  registerSchema,
} from '@/lib/domain/validators'

const validAssessment = {
  interests: [{ interestId: 'in_fe', weight: 5 }],
  skills: [{ skillId: 'sk_react', level: 'ADVANCED' }],
  availability: [{ id: 'av1', dayOfWeek: 'MON', startMinute: 1080, endMinute: 1260, timezone: 'Asia/Jakarta' }],
  communicationPref: 'CHAT',
  bio: '',
}

describe('emailSchema', () => {
  it('accepts campus emails and rejects personal domains', () => {
    expect(emailSchema.safeParse('rani@eduvance.ac.id').success).toBe(true)
    expect(emailSchema.safeParse('rani@student.ac.id').success).toBe(true)
    expect(emailSchema.safeParse('rani@gmail.com').success).toBe(false)
  })

  it('normalizes whitespace and casing', () => {
    expect(emailSchema.parse('  Rani@EduVance.ac.id  ')).toBe('rani@eduvance.ac.id')
  })
})

describe('registerSchema', () => {
  const valid = {
    name: 'Rani',
    email: 'rani@eduvance.ac.id',
    password: 'demo123',
    campus: 'Universitas Nusantara',
    major: 'Informatika',
    semester: 4,
  }

  it('accepts complete registrations', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects out-of-range semesters and short passwords', () => {
    expect(registerSchema.safeParse({ ...valid, semester: 2 }).success).toBe(false)
    expect(registerSchema.safeParse({ ...valid, password: '123' }).success).toBe(false)
  })
})

describe('assessmentSchema', () => {
  it('accepts a complete assessment', () => {
    expect(assessmentSchema.safeParse(validAssessment).success).toBe(true)
  })

  it('limits interests to three unique entries', () => {
    const four = {
      ...validAssessment,
      interests: ['in_fe', 'in_be', 'in_pd', 'in_da'].map((interestId) => ({ interestId, weight: 3 })),
    }
    expect(assessmentSchema.safeParse(four).success).toBe(false)
    const duplicate = {
      ...validAssessment,
      interests: [{ interestId: 'in_fe', weight: 3 }, { interestId: 'in_fe', weight: 2 }],
    }
    expect(assessmentSchema.safeParse(duplicate).success).toBe(false)
  })

  it('requires start time before end time', () => {
    const invalid = {
      ...validAssessment,
      availability: [{ ...validAssessment.availability[0], startMinute: 1260, endMinute: 1080 }],
    }
    expect(assessmentSchema.safeParse(invalid).success).toBe(false)
  })
})

describe('evidenceSchema', () => {
  it('requires a URL for links and a description for text', () => {
    expect(evidenceSchema.safeParse({ type: 'LINK' }).success).toBe(false)
    expect(evidenceSchema.safeParse({ type: 'LINK', url: 'https://example.com' }).success).toBe(true)
    expect(evidenceSchema.safeParse({ type: 'TEXT' }).success).toBe(false)
    expect(evidenceSchema.safeParse({ type: 'TEXT', description: 'Catatan' }).success).toBe(true)
  })

  it('rejects files over 2 MB', () => {
    const result = evidenceSchema.safeParse({ type: 'FILE', fileName: 'a.pdf', fileSize: 3 * 1024 * 1024 })
    expect(result.success).toBe(false)
  })
})

describe('projectSchema', () => {
  const valid = {
    title: 'Kampus Connect',
    summary: 'Portal kampus mahasiswa',
    brief: 'Membangun portal kampus yang bermanfaat bagi seluruh mahasiswa.',
    maxMembers: 4,
    roles: [{ title: 'Frontend', description: 'UI', slots: 1, skills: [{ skillId: 'sk_react', weight: 5 }] }],
  }

  it('requires at least one role', () => {
    expect(projectSchema.safeParse(valid).success).toBe(true)
    expect(projectSchema.safeParse({ ...valid, roles: [] }).success).toBe(false)
  })

  it('rejects more than three interest tags', () => {
    expect(projectSchema.safeParse({ ...valid, interestIds: ['a', 'b', 'c', 'd'] }).success).toBe(false)
  })
})

describe('portfolio/profile schemas and firstIssue', () => {
  it('validates portfolio and profile payloads', () => {
    expect(portfolioSchema.safeParse({ title: 'Portal', description: 'Deskripsi yang cukup panjang.' }).success).toBe(true)
    expect(portfolioSchema.safeParse({ title: 'P', description: 'pendek' }).success).toBe(false)
    const profile = {
      name: 'Rani',
      campus: 'Universitas Nusantara',
      major: 'Informatika',
      semester: 4,
      bio: '',
      communicationPref: 'CHAT',
    }
    expect(profileSchema.safeParse(profile).success).toBe(true)
  })

  it('returns the first Zod issue message', () => {
    const result = registerSchema.safeParse({ name: '', email: 'x', password: '', campus: '', major: '', semester: 1 })
    expect(result.success).toBe(false)
    if (!result.success) expect(firstIssue(result.error)).toBeTruthy()
    const manual = z.string().min(1).safeParse('')
    if (!manual.success) expect(typeof firstIssue(manual.error)).toBe('string')
  })
})
