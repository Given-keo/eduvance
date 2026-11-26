import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FolderKanban,
  Layers3,
  MessagesSquare,
  Search,
  Target,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Badge, Button, Card, Input } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { PublicShell } from '@/components/layout/PublicShell'

const container = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6'

export function LandingPage() {
  const { t, language } = useI18n()
  const { data, switchDemoUser, supabaseStatus } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const search = (event: FormEvent) => {
    event.preventDefault()
    navigate(query.trim() ? `/explore/projects?search=${encodeURIComponent(query.trim())}` : '/explore/projects')
  }

  const openProjects = data.projects.filter((p) => p.status === 'OPEN' || p.status === 'IN_PROGRESS')
  const normalizedQuery = query.trim().toLowerCase()
  const visibleProjects = (normalizedQuery
    ? openProjects.filter((project) => {
        const roles = data.projectRoles.filter((role) => role.projectId === project.id).map((role) => role.title).join(' ')
        return `${project.title} ${project.summary} ${roles}`.toLowerCase().includes(normalizedQuery)
      })
    : openProjects
  ).slice(0, 4)

  const stats = [
    { value: openProjects.length, label: t('landing.statProjects') },
    { value: data.users.filter((u) => u.role === 'STUDENT').length, label: t('landing.statStudents') },
    { value: data.skills.length, label: t('landing.statSkills') },
  ]

  const features = [
    { icon: Target, title: t('landing.feature1Title'), desc: t('landing.feature1Desc') },
    { icon: Compass, title: t('landing.feature2Title'), desc: t('landing.feature2Desc') },
    { icon: Users, title: t('landing.feature3Title'), desc: t('landing.feature3Desc') },
    { icon: Layers3, title: t('landing.feature4Title'), desc: t('landing.feature4Desc') },
  ]

  const steps = [t('landing.how1'), t('landing.how2'), t('landing.how3'), t('landing.how4')]

  const featuredTracks = data.learningTracks.slice(0, 3)
  const featuredThreads = [...data.forumThreads]
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3)

  const localized = (value: { id: string; en: string }) => (language === 'id' ? value.id : value.en)

  const tryDemo = (role: 'student' | 'organizer' | 'admin') => {
    switchDemoUser(role)
    toast.success(t('landing.demoTitle'))
    navigate('/dashboard')
  }

  return (
    <PublicShell>
      <div className={`${container} pt-6 sm:pt-8`}>
        <section className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Card className="p-5 sm:p-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
              <Compass className="h-4 w-4" /> {t('landing.badge')}
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              <span className="block">{t('landing.title1')}</span>
              <span className="block text-brand-600 dark:text-brand-400">{t('landing.title2')}</span>
            </h1>
            <p className="muted-text mt-3 max-w-lg text-sm leading-relaxed">{t('landing.subtitle')}</p>

            <form onSubmit={search} className="mt-5 flex gap-2">
              <div className="relative min-w-0 flex-1">
                <Search className="meta-text absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                <Input
                  className="h-10 pl-9"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('landing.searchPlaceholder')}
                  aria-label={t('landing.searchPlaceholder')}
                />
              </div>
              <Button type="submit">{t('landing.searchButton')}</Button>
            </form>

            <div className="mt-3 flex flex-wrap gap-2">
              <Link to="/explore/projects" className="focus-ring rounded-md">
                <Button size="sm">
                  {t('landing.ctaExplore')} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login" className="focus-ring rounded-md">
                <Button variant="secondary" size="sm">{t('nav.login')}</Button>
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-t pt-4 text-[11px] meta-text">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-brand-600" /> {t('landing.guestHint')}</span>
              <span>ID / EN</span>
              <span>Light / Dark</span>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <FolderKanban className="h-4 w-4 shrink-0 text-brand-600" />
                <h2 className="truncate text-sm font-semibold">{t('landing.sectionProjects')}</h2>
              </div>
              <Link to="/explore/projects" className="focus-ring shrink-0 rounded text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300">
                {t('landing.seeAll')} →
              </Link>
            </div>
            <div>
              {visibleProjects.length === 0 && (
                <p className="muted-text px-5 py-8 text-sm">{t('common.noResults')}</p>
              )}
              {visibleProjects.map((project) => {
                const roles = data.projectRoles.filter((role) => role.projectId === project.id)
                const members = data.teamMembers.filter((member) =>
                  data.teams.some((team) => team.id === member.teamId && team.projectId === project.id),
                ).length
                return (
                  <Link
                    key={project.id}
                    to={`/explore/projects/${project.id}`}
                    className="focus-ring block border-b px-5 py-3 transition-colors last:border-b-0 hover:bg-[var(--surface-muted)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{project.title}</p>
                        <p className="meta-text mt-1 line-clamp-1 text-xs">{project.summary}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {roles.slice(0, 2).map((role) => <Badge key={role.id} tone="neutral">{role.title}</Badge>)}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <Badge tone="brand">{t(`status.${project.status}` as const)}</Badge>
                        <p className="meta-text mt-2 text-[11px] tabular-nums">{members}/{project.maxMembers}</p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t bg-[var(--surface-muted)] px-5 py-3 text-[11px] meta-text">
              {stats.map((stat) => (
                <span key={stat.label}><strong className="text-[var(--text)] tabular-nums">{stat.value}</strong> {stat.label}</span>
              ))}
            </div>
          </Card>
        </section>

        <section className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { to: '/explore/projects', icon: FolderKanban, label: t('landing.navProjects'), desc: t('browse.subtitle') },
            { to: '/explore/learn', icon: BookOpen, label: t('landing.navLearn'), desc: t('learn.subtitle') },
            { to: '/explore/forum', icon: MessagesSquare, label: t('landing.navForum'), desc: t('forum.subtitle') },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="focus-ring rounded-lg">
              <Card className="flex h-full items-start gap-3 p-4 transition-colors hover:bg-[var(--surface-muted)]">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p className="meta-text mt-1 line-clamp-2 text-xs">{item.desc}</p>
                </div>
              </Card>
            </Link>
          ))}
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">{t('landing.featureTitle')}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="p-4">
                <div className="flex items-center gap-2">
                  <feature.icon className="h-4 w-4 text-brand-600" />
                  <h3 className="text-sm font-semibold">{feature.title}</h3>
                </div>
                <p className="muted-text mt-2 text-xs leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-bold tracking-tight sm:text-xl">{t('landing.howTitle')}</h2>
          <Card className="mt-3 overflow-hidden p-0">
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 border-b px-4 py-4 last:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-r lg:last:border-r-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-brand-600 text-[11px] font-bold text-white">{index + 1}</span>
                  <span className="text-sm font-medium">{step}</span>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        <section className="mt-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight sm:text-xl">{t('landing.sectionLearn')}</h2>
              <p className="muted-text mt-1 text-xs">{t('landing.sectionLearnDesc')}</p>
            </div>
            <Link to="/explore/learn" className="focus-ring shrink-0 rounded text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300">
              {t('landing.seeAll')} →
            </Link>
          </div>
          <Card className="mt-3 overflow-hidden p-0">
            {featuredTracks.map((track) => (
              <Link
                key={track.id}
                to={`/explore/learn/${track.id}`}
                className="focus-ring flex items-center justify-between gap-3 border-b px-4 py-3 transition-colors last:border-b-0 hover:bg-[var(--surface-muted)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{localized(track.title)}</p>
                  <p className="meta-text mt-1 line-clamp-1 text-xs">{localized(track.summary)}</p>
                </div>
                <div className="shrink-0 text-right text-[11px] meta-text">
                  <p>{t('learn.modules', { count: track.moduleIds.length })}</p>
                  <p className="mt-1">{t(`level.${track.level}` as const)}</p>
                </div>
              </Link>
            ))}
          </Card>
        </section>

        <section className="mt-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold tracking-tight sm:text-xl">{t('landing.sectionForum')}</h2>
              <p className="muted-text mt-1 text-xs">{t('landing.sectionForumDesc')}</p>
            </div>
            <Link to="/explore/forum" className="focus-ring shrink-0 rounded text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300">
              {t('landing.seeAll')} →
            </Link>
          </div>
          <Card className="mt-3 overflow-hidden p-0">
            {featuredThreads.map((thread) => {
              const replies = data.forumReplies.filter((reply) => reply.threadId === thread.id).length
              const author = data.users.find((user) => user.id === thread.authorId)
              return (
                <Link
                  key={thread.id}
                  to={`/explore/forum/${thread.id}`}
                  className="focus-ring flex items-center justify-between gap-3 border-b px-4 py-3 transition-colors last:border-b-0 hover:bg-[var(--surface-muted)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{thread.title}</p>
                    <p className="meta-text mt-1 text-[11px]">{t('forum.byAuthor')} {author?.name ?? 'EDuvance'} · {t('forum.replies', { count: replies })}</p>
                  </div>
                  <ArrowRight className="meta-text h-4 w-4 shrink-0" />
                </Link>
              )
            })}
          </Card>
        </section>

        <Card className="mt-8 mb-10 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">{t('landing.demoTitle')}</p>
            <h2 className="mt-0.5 text-base font-bold">{t('landing.ctaPrimary')}</h2>
            <p className="muted-text mt-1 text-xs">{t('auth.demoNote')} {supabaseStatus?.message ?? ''}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => tryDemo('student')}>{t('landing.demoStudent')}</Button>
            <Button variant="secondary" size="sm" onClick={() => tryDemo('organizer')}>{t('landing.demoOrganizer')}</Button>
            <Button variant="secondary" size="sm" onClick={() => tryDemo('admin')}>{t('landing.demoAdmin')}</Button>
          </div>
        </Card>
      </div>
    </PublicShell>
  )
}
