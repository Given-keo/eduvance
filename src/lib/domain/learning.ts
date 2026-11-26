import type { LearningModule, LearningProgress, LearningTrack } from '../types'

export const QUIZ_PASS_SCORE = 70

export function quizResult(module: LearningModule, answers: number[]) {
  const correct = module.quiz.reduce((total, question, index) => total + (answers[index] === question.correctIndex ? 1 : 0), 0)
  const score = module.quiz.length === 0 ? 100 : Math.round((correct / module.quiz.length) * 100)
  return { correct, score, passed: score >= QUIZ_PASS_SCORE }
}

export function completedModuleIds(progress: LearningProgress[], userId?: string) {
  return new Set(
    progress
      .filter((item) => Boolean(userId) && item.userId === userId)
      .map((item) => item.moduleId),
  )
}

/** Modules must be finished in the order declared by the track (Dicoding-style). */
export function isModuleUnlocked(track: LearningTrack, moduleId: string, completed: Set<string>) {
  const index = track.moduleIds.indexOf(moduleId)
  if (index < 0) return false
  if (index === 0) return true
  return completed.has(track.moduleIds[index - 1])
}

export function trackProgress(track: LearningTrack, completed: Set<string>) {
  const done = track.moduleIds.filter((id) => completed.has(id)).length
  const total = track.moduleIds.length
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function nextModuleId(track: LearningTrack, completed: Set<string>) {
  return track.moduleIds.find((id) => !completed.has(id))
}

export function skillsForTrack(track: LearningTrack, modules: LearningModule[]) {
  const ids = new Set(track.skillIds)
  for (const module of modules.filter((item) => item.trackId === track.id)) {
    module.skillIds.forEach((id) => ids.add(id))
  }
  return [...ids]
}
