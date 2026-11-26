import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock3, FolderKanban, LockKeyhole } from 'lucide-react'
import { toast } from 'sonner'
import { PublicShell } from '@/components/layout/PublicShell'
import { Badge, Button, Card, EmptyState, Progress } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { completedModuleIds, isModuleUnlocked, skillsForTrack, trackProgress } from '@/lib/domain/learning'
import type { LocalizedText } from '@/lib/types'

const container = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6'

function localized(value: LocalizedText, language: 'id' | 'en') {
  return language === 'id' ? value.id : value.en
}

export function LearningPage() {
  const { t, language } = useI18n()
  const { data, currentUser } = useStore()

  return (
    <PublicShell>
      <div className={`${container} py-8`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
              <BookOpen className="h-3.5 w-3.5" /> {t('learn.trackCount', { count: data.learningTracks.length })}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t('learn.title')}</h1>
            <p className="muted-text mt-1 text-sm">{t('learn.subtitle')}</p>
          </div>
          {currentUser && <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">{t('learn.continue')}</p>}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.learningTracks.map((track) => {
            const modules = data.learningModules.filter((module) => module.trackId === track.id)
            const minutes = modules.reduce((sum, module) => sum + module.minutes, 0)
            const completed = completedModuleIds(data.learningProgress, currentUser?.id)
            const progress = trackProgress(track, completed)
            return (
              <Card key={track.id} className="flex flex-col p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="brand">{t(`level.${track.level}` as const)}</Badge>
                  <Badge tone="neutral">{t('learn.category.' + track.category as 'learn.category.design')}</Badge>
                </div>
                <h2 className="mt-3 text-base font-bold">{localized(track.title, language)}</h2>
                <p className="muted-text mt-1.5 line-clamp-2 flex-1 text-sm">{localized(track.summary, language)}</p>
                <div className="meta-text mt-4 flex items-center gap-4 text-[11px]">
                  <span className="inline-flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" />{t('learn.modules', { count: track.moduleIds.length })}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{t('learn.minutes', { count: minutes })}</span>
                </div>
                {currentUser && (
                  <div className="mt-3">
                    <div className="meta-text flex justify-between text-[11px]">
                      <span>{t('learn.progress')}</span><span>{progress.percent}%</span>
                    </div>
                    <Progress className="mt-1.5" value={progress.percent} />
                  </div>
                )}
                <Link to={`/explore/learn/${track.id}`} className="focus-ring mt-4 rounded-md">
                  <Button variant="secondary" size="sm" className="w-full">
                    {progress.done > 0 ? t('learn.continue') : t('learn.start')} <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </Card>
            )
          })}
        </div>
      </div>
    </PublicShell>
  )
}

export function LearningTrackPage() {
  const { trackId } = useParams()
  const { t, language } = useI18n()
  const { data, currentUser, completeLearningModule } = useStore()
  const navigate = useNavigate()
  const track = data.learningTracks.find((item) => item.id === trackId || item.slug === trackId)

  const completed = completedModuleIds(data.learningProgress, currentUser?.id)
  const [activeId, setActiveId] = useState<string | null>(() => {
    if (!track) return null
    return track.moduleIds.find((id) => !completed.has(id)) ?? track.moduleIds[0] ?? null
  })
  const [answers, setAnswers] = useState<Record<string, number>>({})

  if (!track) {
    return (
      <PublicShell>
        <div className={`${container} py-12`}>
          <EmptyState icon={<BookOpen className="h-6 w-6" />} title={t('error.notFound')} action={<Link to="/explore/learn"><Button>{t('common.back')}</Button></Link>} />
        </div>
      </PublicShell>
    )
  }

  const modules = data.learningModules.filter((module) => track.moduleIds.includes(module.id))
  const active = modules.find((module) => module.id === activeId) ?? modules[0]
  const progress = trackProgress(track, completed)
  const unlocked = active ? isModuleUnlocked(track, active.id, completed) : false
  const done = active ? completed.has(active.id) : false
  const trackSkillIds = new Set(skillsForTrack(track, data.learningModules))
  const relatedProjects = data.projects
    .filter((project) =>
      (project.status === 'OPEN' || project.status === 'IN_PROGRESS') &&
      data.projectRoles.some((role) =>
        role.projectId === project.id &&
        data.roleSkills.some((rs) => rs.roleId === role.id && trackSkillIds.has(rs.skillId)),
      ),
    )
    .slice(0, 3)

  const openModule = (moduleId: string) => {
    setAnswers({})
    setActiveId(moduleId)
  }

  const submitQuiz = () => {
    if (!active) return
    if (!currentUser) {
      toast.info(t('learn.loginToTrack'))
      navigate(`/login?redirect=${encodeURIComponent(`/explore/learn/${track.id}`)}`)
      return
    }
    if (Object.keys(answers).length < active.quiz.length) {
      toast.error(t('learn.answerRequired'))
      return
    }
    const result = completeLearningModule(active.id, active.quiz.map((question) => answers[question.id] ?? -1))
    if (!result.success) {
      toast.error(result.error?.message ?? t('learn.failed'))
      return
    }
    toast.success(t('learn.passed'))
    const next = track.moduleIds.find((id) => !completed.has(id) && id !== active.id)
    if (next) openModule(next)
  }

  return (
    <PublicShell>
      <div className={`${container} py-8`}>
        <Link to="/explore/learn" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-xs muted-text hover:text-[var(--text)]">
          <ArrowLeft className="h-4 w-4" /> {t('learn.backToTrack')}
        </Link>

        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="brand">{t(`level.${track.level}` as const)}</Badge>
            <Badge tone="neutral">{t('learn.category.' + track.category as 'learn.category.design')}</Badge>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">{localized(track.title, language)}</h1>
          <p className="muted-text mt-1.5 text-sm">{localized(track.summary, language)}</p>
          <div className="mt-4">
            <div className="meta-text flex justify-between text-[11px]">
              <span>{t('learn.progress')}</span><span className="tabular-nums">{progress.done}/{progress.total} ({progress.percent}%)</span>
            </div>
            <Progress className="mt-1.5" value={progress.percent} />
          </div>
        </Card>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(220px,25%)_minmax(0,1fr)]">
          <Card className="h-fit overflow-hidden p-0">
            <div className="border-b px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide muted-text">{t('learn.modules')}</p>
            </div>
            <div className="p-1.5">
              {modules.map((module, index) => {
                const isDone = completed.has(module.id)
                const isOpen = isModuleUnlocked(track, module.id, completed)
                const isCurrent = active?.id === module.id
                return (
                  <button
                    key={module.id}
                    type="button"
                    onClick={() => (isOpen ? openModule(module.id) : toast.info(t('learn.locked')))}
                    className={`focus-ring flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${isCurrent ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'hover:bg-[var(--surface-muted)]'}`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${isDone ? 'bg-brand-600 text-white' : isOpen ? 'bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-100' : 'bg-[var(--surface-muted)] muted-text'}`}>
                      {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : isOpen ? index + 1 : <LockKeyhole className="h-3 w-3" />}
                    </span>
                    <span className="flex-1 font-medium">{localized(module.title, language)}</span>
                    <span className="meta-text text-[10px]">{module.minutes}m</span>
                  </button>
                )
              })}
            </div>
          </Card>

          {active && (
            <div className="space-y-4">
              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold tracking-tight">{localized(active.title, language)}</h2>
                  <Badge tone={done ? 'brand' : unlocked ? 'brand' : 'neutral'}>
                    {done ? t('learn.completed') : unlocked ? t('learn.reading') : t('learn.locked')}
                  </Badge>
                </div>
                <p className="muted-text mt-1.5 text-sm">{localized(active.summary, language)}</p>
                <div className="mt-4 space-y-3 border-t pt-4">
                  {active.reading.map((paragraph, index) => (
                    <p key={index} className="text-sm leading-relaxed">{localized(paragraph, language)}</p>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-4">
                  <span className="muted-text mr-1 self-center text-xs">{t('learn.skills')}:</span>
                  {active.skillIds.map((skillId) => {
                    const skill = data.skills.find((item) => item.id === skillId)
                    return skill ? <Badge key={skillId} tone="neutral">{skill.name}</Badge> : null
                  })}
                </div>
              </Card>

              <Card className="p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-brand-600" />
                  <h2 className="text-sm font-semibold">{t('learn.quiz')}</h2>
                </div>
                <p className="muted-text mt-1 text-xs">{t('learn.quizIntro', { count: active.quiz.length })}</p>
                {!unlocked && <p className="mt-3 rounded bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">{t('learn.locked')}</p>}
                <div className="mt-4 space-y-4">
                  {active.quiz.map((question, index) => (
                    <div key={question.id}>
                      <p className="text-sm font-medium">{index + 1}. {localized(question.prompt, language)}</p>
                      <div className="mt-2 space-y-1.5">
                        {question.options.map((option, optionIndex) => (
                          <label key={optionIndex} className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-[var(--surface-muted)]">
                            <input
                              type="radio"
                              name={question.id}
                              checked={answers[question.id] === optionIndex}
                              onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))}
                              disabled={done || !unlocked}
                              className="accent-brand-600"
                            />
                            {localized(option, language)}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {!done && (
                    <Button size="sm" onClick={submitQuiz} disabled={!unlocked}>
                      {currentUser ? t('learn.check') : t('learn.loginToTrack')} <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                  {done && (
                    <Badge tone="brand"><CheckCircle2 className="h-3.5 w-3.5" /> {t('learn.completed')}</Badge>
                  )}
                </div>
                {!currentUser && <p className="muted-text mt-2 text-xs">{t('learn.guestReading')}</p>}
              </Card>

              <Card className="p-5">
                <div className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4 text-brand-600" />
                  <h2 className="text-sm font-semibold">{t('learn.relatedProjects')}</h2>
                </div>
                <p className="muted-text mt-1 text-xs">{t('learn.relatedProjectsDesc')}</p>
                {relatedProjects.length === 0 ? (
                  <p className="muted-text mt-3 text-sm">{t('common.noResults')}</p>
                ) : (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {relatedProjects.map((project) => (
                      <Link key={project.id} to={`/explore/projects/${project.id}`} className="focus-ring rounded-md border p-3 transition-colors hover:bg-[var(--surface-muted)]">
                        <p className="text-sm font-semibold">{project.title}</p>
                        <p className="meta-text mt-1 line-clamp-2 text-[11px]">{project.summary}</p>
                        <p className="mt-2 text-[11px] font-medium text-brand-700 dark:text-brand-300">{t('browse.viewDetail')} →</p>
                      </Link>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </PublicShell>
  )
}
