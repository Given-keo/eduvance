import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  FolderKanban,
  MessagesSquare,
  Search,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { PublicShell } from '@/components/layout/PublicShell'
import { Badge, Button, Card, EmptyState, Input, Label, Select } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore, skillsForRole } from '@/lib/data/store'
import { SKILLS } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import type { ProjectStatus } from '@/lib/types'

const container = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6'

export function PublicProjectsPage() {
  const { t, language } = useI18n()
  const { data } = useStore()
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('search') ?? '')
  const [skill, setSkill] = useState('')
  const [status, setStatus] = useState('')

  const projects = useMemo(() => data.projects.filter((project) => {
    if (!['OPEN', 'IN_PROGRESS', 'COMPLETED'].includes(project.status)) return false
    if (status && project.status !== status) return false
    if (skill && !data.roleSkills.some((rs) => {
      const role = data.projectRoles.find((r) => r.id === rs.roleId)
      return role?.projectId === project.id && rs.skillId === skill
    })) return false
    if (query) {
      const roles = data.projectRoles.filter((r) => r.projectId === project.id).map((r) => r.title).join(' ')
      return `${project.title} ${project.summary} ${roles}`.toLowerCase().includes(query.toLowerCase())
    }
    return true
  }), [data, query, skill, status])

  return (
    <PublicShell>
      <div className={`${container} py-8`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
              <FolderKanban className="h-3.5 w-3.5" /> {t('browse.noLogin')}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t('browse.title')}</h1>
            <p className="muted-text mt-1 text-sm">{t('browse.subtitle')}</p>
          </div>
          <p className="text-xs font-semibold tabular-nums text-brand-700 dark:text-brand-300">
            {t('browse.results', { count: projects.length })}
          </p>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(220px,25%)_minmax(0,1fr)]">
          <Card className="h-fit p-4">
            <h2 className="text-sm font-semibold">{t('common.search')}</h2>
            <div className="mt-3 space-y-4">
              <div>
                <Label htmlFor="project-search">{t('common.search')}</Label>
                <div className="relative">
                  <Search className="meta-text absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
                  <Input id="project-search" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('browse.searchPlaceholder')} />
                </div>
              </div>
              <div>
                <Label htmlFor="skill-filter">{t('browse.filterSkill')}</Label>
                <Select id="skill-filter" value={skill} onChange={(e) => setSkill(e.target.value)}>
                  <option value="">{t('common.all')}</option>
                  {SKILLS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="status-filter">{t('browse.filterStatus')}</Label>
                <Select id="status-filter" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="">{t('common.all')}</option>
                  {(['OPEN', 'IN_PROGRESS', 'COMPLETED'] as ProjectStatus[]).map((item) => (
                    <option key={item} value={item}>{t(`status.${item}` as const)}</option>
                  ))}
                </Select>
              </div>
              {(query || skill || status) && (
                <Button variant="link" size="sm" onClick={() => { setQuery(''); setSkill(''); setStatus('') }}>
                  {t('browse.clear')}
                </Button>
              )}
            </div>
            <div className="mt-4 border-t pt-4 text-[11px] meta-text">{t('browse.credit')}</div>
          </Card>

          <div>
            <Card className="overflow-hidden p-0">
              {projects.length === 0 && <EmptyState icon={<FolderKanban className="h-6 w-6" />} title={t('common.noResults')} />}
              {projects.map((project) => {
                const roles = data.projectRoles.filter((r) => r.projectId === project.id)
                const members = data.teamMembers.filter((m) => data.teams.some((team) => team.id === m.teamId && team.projectId === project.id)).length
                return (
                  <Link
                    key={project.id}
                    to={`/explore/projects/${project.id}`}
                    className="focus-ring block border-b px-4 py-4 transition-colors last:border-b-0 hover:bg-[var(--surface-muted)] sm:px-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="brand">{t(`status.${project.status}` as const)}</Badge>
                          <h2 className="text-base font-semibold">{project.title}</h2>
                        </div>
                        <p className="muted-text mt-1.5 line-clamp-2 text-sm">{project.summary}</p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {roles.slice(0, 3).map((role) => <Badge key={role.id} tone="neutral">{role.title}</Badge>)}
                        </div>
                      </div>
                      <ArrowRight className="meta-text mt-1 h-4 w-4 shrink-0" />
                    </div>
                    <div className="meta-text mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-2.5 text-[11px]">
                      <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{members}/{project.maxMembers}</span>
                      <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{formatDate(project.endDate, language)}</span>
                      {project.durationWeeks && <span>{project.durationWeeks} {t('common.weeks')}</span>}
                    </div>
                  </Link>
                )
              })}
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  )
}

export function PublicProjectDetailPage() {
  const { id } = useParams()
  const { t, language } = useI18n()
  const { data, currentUser } = useStore()
  const navigate = useNavigate()
  const project = data.projects.find((item) => item.id === id || item.slug === id)

  if (!project) {
    return (
      <PublicShell>
        <div className={`${container} py-12`}>
          <EmptyState icon={<FolderKanban className="h-6 w-6" />} title={t('browse.notFound')} action={<Link to="/explore/projects"><Button>{t('common.back')}</Button></Link>} />
        </div>
      </PublicShell>
    )
  }

  const roles = data.projectRoles.filter((r) => r.projectId === project.id)
  const organizer = data.users.find((u) => u.id === project.organizerId)
  const community = data.communities.find((c) => c.id === project.communityId)
  const threads = data.forumThreads.filter((thread) => thread.projectId === project.id)

  const apply = () => {
    if (currentUser) {
      navigate(`/projects/${project.id}`)
      return
    }
    toast.info(t('browse.guestApply'))
    navigate(`/login?redirect=${encodeURIComponent(`/explore/projects/${project.id}`)}`)
  }

  return (
    <PublicShell>
      <div className={`${container} py-8`}>
        <Link to="/explore/projects" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-xs muted-text hover:text-[var(--text)]">
          <ArrowLeft className="h-4 w-4" /> {t('common.back')}
        </Link>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,30%)]">
          <div className="space-y-4">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{t(`status.${project.status}` as const)}</Badge>
                {community && <Badge tone="neutral">{community.name}</Badge>}
              </div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{project.title}</h1>
              <p className="muted-text mt-2 text-sm">{project.summary}</p>
              <div className="meta-text mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                <span>{t('common.by')} <strong className="text-[var(--text)]">{organizer?.name}</strong></span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{formatDate(project.startDate, language)} — {formatDate(project.endDate, language)}</span>
              </div>
              <div className="mt-5 border-t pt-4">
                <h2 className="text-sm font-semibold">{t('projects.about')}</h2>
                <p className="muted-text mt-2 whitespace-pre-line text-sm leading-relaxed">{project.brief}</p>
              </div>
            </Card>

            <Card className="overflow-hidden p-0">
              <div className="border-b px-5 py-3">
                <h2 className="text-sm font-semibold">{t('browse.rolesNeeded')}</h2>
              </div>
              {roles.map((role) => (
                <div key={role.id} className="border-b px-5 py-4 last:border-b-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{role.title}</p>
                      <p className="muted-text mt-1 text-xs">{role.description}</p>
                    </div>
                    <Badge tone="neutral">{role.slots} {t('browse.slots')}</Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {skillsForRole(data, role.id).map(({ skill, weight }) => (
                      <Badge key={skill!.id} tone="brand">{skill!.name} · P{weight}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-5">
              <p className="text-xs font-semibold text-brand-700 dark:text-brand-300">{t('browse.noLogin')}</p>
              <h2 className="mt-1 text-base font-bold">{t('browse.applyCta')}</h2>
              <p className="muted-text mt-1 text-xs">{t('browse.credit')}</p>
              <Button className="mt-4 w-full" onClick={apply}>
                {currentUser ? t('browse.applyCta') : t('browse.guestApply')} <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>

            <Card className="overflow-hidden p-0">
              <div className="flex items-center gap-2 border-b px-5 py-3">
                <MessagesSquare className="h-4 w-4 text-brand-600" />
                <h2 className="text-sm font-semibold">{t('browse.relatedDiscussion')}</h2>
              </div>
              {threads.length === 0 ? (
                <p className="muted-text px-5 py-4 text-sm">{t('forum.noThreads')}</p>
              ) : (
                threads.map((thread) => (
                  <Link key={thread.id} to={`/explore/forum/${thread.id}`} className="focus-ring block border-b px-5 py-3 transition-colors last:border-b-0 hover:bg-[var(--surface-muted)]">
                    <p className="text-sm font-medium">{thread.title}</p>
                    <p className="meta-text mt-1 text-[11px]">
                      {data.forumReplies.filter((r) => r.threadId === thread.id).length} {t('forum.replies', { count: 0 }).replace(/^\d+\s*/, '')}
                    </p>
                  </Link>
                ))
              )}
            </Card>
          </div>
        </div>
      </div>
    </PublicShell>
  )
}
