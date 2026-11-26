import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

// Keep the health-check effect pending so tests do not race an async setState.
vi.mock('@/lib/data/supabase', () => ({
  checkSupabase: () => new Promise(() => {}),
  isSupabaseConfigured: false,
  getSupabaseClient: () => null,
}))
import { StoreProvider, useStore } from '@/lib/data/store'
import { createSeedData, DEMO_CREDENTIALS } from '@/lib/data/seed'
import {
  completedModuleIds,
  isModuleUnlocked,
  nextModuleId,
  quizResult,
  QUIZ_PASS_SCORE,
  trackProgress,
} from '@/lib/domain/learning'

function wrapper({ children }: { children: ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>
}

describe('learning domain', () => {
  const data = createSeedData()
  const track = data.learningTracks.find((item) => item.id === 'lt_design')!
  const [first, second, third] = track.moduleIds

  it('scores quizzes against the 70% pass threshold', () => {
    expect(QUIZ_PASS_SCORE).toBe(70)
    expect(quizResult(data.learningModules.find((m) => m.id === first)!, [1, 1]).score).toBe(100)
    expect(quizResult(data.learningModules.find((m) => m.id === first)!, [1, 0]).score).toBe(50)
    const failed = quizResult(data.learningModules.find((m) => m.id === first)!, [0, 2])
    expect(failed.passed).toBe(false)
    expect(failed.score).toBe(0)
  })

  it('unlocks modules strictly in track order', () => {
    const none = completedModuleIds(data.learningProgress, 'someone-else')
    expect(isModuleUnlocked(track, first, none)).toBe(true)
    expect(isModuleUnlocked(track, second, none)).toBe(false)

    const oneDone = new Set([first])
    expect(isModuleUnlocked(track, second, oneDone)).toBe(true)
    expect(isModuleUnlocked(track, third, oneDone)).toBe(false)
    expect(nextModuleId(track, oneDone)).toBe(second)
  })

  it('reports sequential progress for a user', () => {
    const rani = data.users[0]
    const completed = completedModuleIds(data.learningProgress, rani.id)
    expect(completed.has(first)).toBe(true)
    expect(trackProgress(track, completed)).toMatchObject({ done: 1, total: 3, percent: 33 })
  })

  it('keeps learning and forum seed data referentially valid', () => {
    const skillIds = new Set(data.skills.map((skill) => skill.id))
    const userIds = new Set(data.users.map((user) => user.id))
    const projectIds = new Set(data.projects.map((project) => project.id))
    const categoryIds = new Set(data.forumCategories.map((category) => category.id))
    const threadIds = new Set(data.forumThreads.map((thread) => thread.id))

    for (const module of data.learningModules) {
      expect(module.reading.length).toBeGreaterThan(0)
      expect(module.quiz.length).toBeGreaterThan(0)
      expect(module.skillIds.every((id) => skillIds.has(id))).toBe(true)
      expect(module.quiz.every((question) => question.correctIndex >= 0 && question.correctIndex < question.options.length)).toBe(true)
    }
    for (const item of data.learningTracks) {
      expect(item.moduleIds.every((id) => data.learningModules.some((module) => module.id === id && module.trackId === item.id))).toBe(true)
      expect(item.skillIds.every((id) => skillIds.has(id))).toBe(true)
    }
    expect(data.forumThreads.every((thread) => categoryIds.has(thread.categoryId) && userIds.has(thread.authorId))).toBe(true)
    expect(data.forumThreads.every((thread) => !thread.projectId || projectIds.has(thread.projectId))).toBe(true)
    expect(data.forumReplies.every((reply) => threadIds.has(reply.threadId) && userIds.has(reply.authorId))).toBe(true)
  })
})

describe('learning store actions', () => {
  it('requires login to save progress', () => {
    const { result } = renderHook(() => useStore(), { wrapper })
    const outcome = result.current.completeLearningModule('lm_design_research', [1, 1])
    expect(outcome.success).toBe(false)
    expect(outcome.error?.code).toBe('UNAUTHENTICATED')
  })

  it('rejects low quiz scores and locked modules, then grants skills on success', () => {
    const { result } = renderHook(() => useStore(), { wrapper })
    act(() => {
      const login = result.current.login(DEMO_CREDENTIALS.student.email, DEMO_CREDENTIALS.student.password)
      expect(login.success).toBe(true)
    })

    const locked = result.current.completeLearningModule('lm_design_system', [0, 0])
    expect(locked.error?.code).toBe('LOCKED')

    const module = result.current.data.learningModules.find((item) => item.id === 'lm_design_wireframe')!
    const alreadyKnown = new Set(
      result.current.data.userSkills.filter((skill) => skill.userId === result.current.currentUser!.id).map((skill) => skill.skillId),
    )
    const wrong = module.quiz.map((question) => (question.correctIndex + 1) % question.options.length)
    const failed = result.current.completeLearningModule(module.id, wrong)
    expect(failed.error?.code).toBe('QUIZ_FAILED')

    const userId = result.current.currentUser!.id
    act(() => {
      const passed = result.current.completeLearningModule(
        module.id,
        module.quiz.map((question) => question.correctIndex),
      )
      expect(passed.success).toBe(true)
    })

    expect(result.current.data.learningProgress.some((p) => p.userId === userId && p.moduleId === module.id)).toBe(true)
    for (const skillId of module.skillIds) {
      expect(result.current.data.userSkills.some((s) => s.userId === userId && s.skillId === skillId)).toBe(true)
      if (!alreadyKnown.has(skillId)) {
        expect(
          result.current.data.userSkills.some((s) => s.userId === userId && s.skillId === skillId && s.source === 'LEARNING'),
        ).toBe(true)
      }
    }
    expect(
      result.current.data.matchingScores.some((score) => score.userId === userId && score.entityType === 'PROJECT'),
    ).toBe(true)
  })
})
