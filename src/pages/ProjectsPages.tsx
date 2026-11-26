import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Filter,
  FolderKanban,
  Pencil,
  Plus,
  Send,
  Trash2,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { Badge, Button, Card, EmptyState, Input, Label, Modal, Progress, Select, Textarea } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore, matchScoreFor, skillsForRole } from '@/lib/data/store'
import { INTERESTS, SKILLS, VISIBLE_PROJECT_STATUSES } from '@/lib/constants'
import { canManageProject } from '@/lib/domain/permissions'
import { reasonLabel } from '@/lib/domain/reasons'
import { formatDate, publicUrl, uid } from '@/lib/utils'
import { copyToClipboard } from '@/lib/utils'
import type { ProjectStatus } from '@/lib/types'

type Filters = { search: string; status: string; community: string; skill: string; role: string; duration: string }

const emptyFilters: Filters = { search: '', status: '', community: '', skill: '', role: '', duration: '' }

export function ProjectsPage() {
  const { t, language } = useI18n()
  const { data, currentUser } = useStore()
  const [filters, setFilters] = useState<Filters>(emptyFilters)

  const communities = data.communities
  const roles = data.projectRoles
  const projects = useMemo(() => {
    return data.projects.filter((project) => {
      const isOwner = currentUser && project.organizerId === currentUser.id
      const isVisible = VISIBLE_PROJECT_STATUSES.includes(project.status) || (project.status === 'COMPLETED') || isOwner || currentUser?.role === 'ADMIN'
      if (!isVisible) return false
      if (filters.status && project.status !== filters.status) return false
      if (filters.community && project.communityId !== filters.community) return false
      if (filters.search) {
        const organizer = data.users.find((u) => u.id === project.organizerId)?.name ?? ''
        const haystack = `${project.title} ${project.summary} ${organizer}`.toLowerCase()
        if (!haystack.includes(filters.search.toLowerCase())) return false
      }
      const projectRoles = roles.filter((r) => r.projectId === project.id)
      if (filters.role && !projectRoles.some((r) => r.id === filters.role)) return false
      if (filters.skill) {
        const roleIds = new Set(projectRoles.map((r) => r.id))
        if (!data.roleSkills.some((rs) => roleIds.has(rs.roleId) && rs.skillId === filters.skill)) return false
      }
      if (filters.duration) {
        const weeks = project.durationWeeks ?? 0
        if (filters.duration === 'short' && weeks > 4) return false
        if (filters.duration === 'medium' && (weeks <= 4 || weeks > 12)) return false
        if (filters.duration === 'long' && weeks <= 12) return false
      }
      return true
    })
  }, [data, filters, currentUser, roles])

  const set = (key: keyof Filters, value: string) => setFilters((f) => ({ ...f, [key]: value }))
  const activeFilters = Object.values(filters).filter(Boolean).length

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('projects.title')}</h1>
          <p className="muted-text mt-1 text-sm">{t('projects.subtitle')}</p>
        </div>
        {currentUser?.emailVerified && (
          <Link to="/projects/new"><Button size="sm"><Plus className="h-4 w-4" /> {t('projects.new')}</Button></Link>
        )}
      </div>

      <Card className="mt-6 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-3">
            <Input value={filters.search} onChange={(e) => set('search', e.target.value)} placeholder={t('projects.searchPlaceholder')} />
          </div>
          <div>
            <Label>{t('projects.filterStatus')}</Label>
            <Select value={filters.status} onChange={(e) => set('status', e.target.value)}>
              <option value="">{t('common.all')}</option>
              {(['OPEN', 'IN_PROGRESS', 'COMPLETED'] as ProjectStatus[]).map((s) => <option key={s} value={s}>{t(`status.${s}` as const)}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('projects.filterCommunity')}</Label>
            <Select value={filters.community} onChange={(e) => set('community', e.target.value)}>
              <option value="">{t('common.all')}</option>
              {communities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('projects.filterSkill')}</Label>
            <Select value={filters.skill} onChange={(e) => set('skill', e.target.value)}>
              <option value="">{t('common.all')}</option>
              {SKILLS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('projects.filterRole')}</Label>
            <Select value={filters.role} onChange={(e) => set('role', e.target.value)}>
              <option value="">{t('common.all')}</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('projects.filterDuration')}</Label>
            <Select value={filters.duration} onChange={(e) => set('duration', e.target.value)}>
              <option value="">{t('common.all')}</option>
              <option value="short">≤ 4 {t('common.weeks')}</option>
              <option value="medium">5–12 {t('common.weeks')}</option>
              <option value="long">&gt; 12 {t('common.weeks')}</option>
            </Select>
          </div>
        </div>
        {activeFilters > 0 && (
          <div className="mt-3 flex items-center gap-2 border-t pt-3">
            <Filter className="h-3.5 w-3.5 muted-text" />
            <span className="text-xs muted-text">{activeFilters} filter</span>
            <Button variant="link" size="sm" onClick={() => setFilters(emptyFilters)}>{t('projects.clearFilters')}</Button>
          </div>
        )}
      </Card>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.length === 0 && <div className="md:col-span-2 xl:col-span-3"><EmptyState icon={<FolderKanban className="h-8 w-8" />} title={t('common.noResults')} /></div>}
        {projects.map((project) => {
          const score = matchScoreFor(data, currentUser?.id, 'PROJECT', project.id)
          const projectRoles = data.projectRoles.filter((r) => r.projectId === project.id)
          const memberCount = data.teamMembers.filter((m) => data.teams.some((team) => team.id === m.teamId && team.projectId === project.id)).length
          return (
            <Card key={project.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <Badge tone={project.status === 'OPEN' ? 'brand' : project.status === 'IN_PROGRESS' ? 'blue' : 'neutral'}>{t(`status.${project.status}` as const)}</Badge>
                {score && <Badge tone="brand">{score.score.toFixed(1)}% {t('common.match')}</Badge>}
              </div>
              <Link to={`/projects/${project.id}`} className="focus-ring mt-3 rounded text-lg font-bold tracking-tight hover:text-brand-600 dark:hover:text-brand-400">
                {project.title}
              </Link>
              <p className="muted-text mt-1.5 line-clamp-3 flex-1 text-sm">{project.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {projectRoles.slice(0, 3).map((role) => <Badge key={role.id} tone="neutral">{role.title}</Badge>)}
              </div>
              <div className="muted-text mt-4 flex items-center justify-between border-t pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{memberCount}/{project.maxMembers}</span>
                <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" />{project.endDate ? formatDate(project.endDate, language) : '—'}</span>
              </div>
            </Card>
          )
        })}
      </div>
    </AppShell>
  )
}

export function ProjectDetailPage() {
  const { id } = useParams()
  const { t, language } = useI18n()
  const { data, currentUser, submitJoinRequest, withdrawJoinRequest, publishProject, trackEvent } = useStore()
  const [applyRole, setApplyRole] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const project = data.projects.find((p) => p.id === id)
  useEffect(() => {
    if (project && currentUser) trackEvent('PROJECT_VIEW', project.id, { source: 'detail' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.id, currentUser?.id])

  if (!project) {
    return (
      <AppShell>
        <EmptyState icon={<FolderKanban className="h-8 w-8" />} title={t('error.notFound')} action={<Link to="/projects"><Button>{t('common.back')}</Button></Link>} />
      </AppShell>
    )
  }

  const roles = data.projectRoles.filter((r) => r.projectId === project.id)
  const organizer = data.users.find((u) => u.id === project.organizerId)
  const community = data.communities.find((c) => c.id === project.communityId)
  const team = data.teams.find((t2) => t2.projectId === project.id)
  const members = data.teamMembers.filter((m) => m.teamId === team?.id)
  const score = matchScoreFor(data, currentUser?.id, 'PROJECT', project.id)
  const myRequests = data.joinRequests.filter((r) => r.userId === currentUser?.id && r.projectId === project.id)
  const manageable = Boolean(currentUser && canManageProject(currentUser, project))

  const apply = () => {
    if (!applyRole) return
    const result = submitJoinRequest(project.id, applyRole, message)
    if (!result.success) {
      setError(result.error?.message ?? t('error.internal'))
      return
    }
    toast.success(t('projects.applySuccess'))
    setApplyRole(null)
    setMessage('')
    setError('')
  }

  return (
    <AppShell>
      <Link to="/projects" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-sm muted-text hover:text-[var(--text)]">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Link>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Card className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={project.status === 'OPEN' ? 'brand' : 'blue'}>{t(`status.${project.status}` as const)}</Badge>
              {community && <Badge>{community.name}</Badge>}
              {score && <Badge tone="brand">{score.score.toFixed(1)}% {t('common.match')}</Badge>}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{project.title}</h1>
            <p className="muted-text mt-2 text-sm">{project.summary}</p>
            <div className="muted-text mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <span>{t('common.by')} <strong className="text-[var(--text)]">{organizer?.name}</strong></span>
              <span><Users className="mr-1 inline h-3.5 w-3.5" />{members.length}/{project.maxMembers} {t('common.members')}</span>
              <span><CalendarDays className="mr-1 inline h-3.5 w-3.5" />{formatDate(project.startDate, language)} — {formatDate(project.endDate, language)}</span>
            </div>
            <div className="mt-6 border-t pt-5">
              <h2 className="font-semibold">{t('projects.about')}</h2>
              <p className="muted-text mt-2 whitespace-pre-line text-sm leading-relaxed">{project.brief}</p>
            </div>
            {manageable && (
              <div className="mt-6 flex flex-wrap gap-2 border-t pt-5">
                <Link to={`/projects/${project.id}/edit`}><Button variant="secondary" size="sm"><Pencil className="h-4 w-4" /> {t('common.edit')}</Button></Link>
                {project.status === 'DRAFT' && <Button size="sm" onClick={() => { publishProject(project.id); toast.success(t('projects.publishSuccess')) }}><Check className="h-4 w-4" /> {t('projects.publish')}</Button>}
                <Button variant="ghost" size="sm" onClick={async () => { const ok = await copyToClipboard(publicUrl(`projects/${project.slug}`)); toast[ok ? 'success' : 'error'](ok ? t('common.copied') : t('common.error')) }}>
                  {t('common.copyLink')}
                </Button>
              </div>
            )}
          </Card>

          <Card className="p-5 sm:p-7">
            <h2 className="text-lg font-bold">{t('projects.rolesNeeded')}</h2>
            <div className="mt-4 space-y-3">
              {roles.map((role) => {
                const filled = members.filter((m) => m.roleId === role.id).length
                const myRequest = myRequests.find((r) => r.roleId === role.id)
                return (
                  <div key={role.id} className="rounded-md border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{role.title}</p>
                        <p className="muted-text mt-1 text-xs">{role.description}</p>
                      </div>
                      <Badge>{filled}/{role.slots} {t('common.slots')}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {skillsForRole(data, role.id).map(({ skill, weight }) => (
                        <Badge key={skill!.id} tone="blue">{skill!.name} · P{weight}</Badge>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
                      {currentUser && project.status === 'OPEN' && !manageable && (
                        myRequest?.status === 'PENDING' ? (
                          <Button variant="secondary" size="sm" onClick={() => { withdrawJoinRequest(myRequest.id); toast.success(t('common.withdraw')) }}>
                            {t('common.withdraw')}
                          </Button>
                        ) : (
                          <Button size="sm" onClick={() => { setApplyRole(role.id); setError('') }} disabled={filled >= role.slots}>
                            <Send className="h-3.5 w-3.5" /> {t('common.apply')}
                          </Button>
                        )
                      )}
                      {filled >= role.slots && <span className="muted-text self-center text-xs">{t('error.capacity')}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          {score && (
            <Card className="p-5">
              <h2 className="font-semibold">{t('projects.matchReasons')}</h2>
              <Progress className="mt-3" value={score.score} />
              <p className="mt-2 text-2xl font-bold text-brand-600 dark:text-brand-400">{score.score.toFixed(1)}%</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {score.reasons.length ? score.reasons.map((r) => <Badge key={r} tone="brand">{reasonLabel(r, language)}</Badge>) : <p className="muted-text text-xs">{t('projects.noAssessment')}</p>}
              </div>
            </Card>
          )}
          <Card className="p-5">
            <h2 className="font-semibold">{t('projects.members')}</h2>
            {members.length === 0 ? (
              <p className="muted-text mt-2 text-sm">{t('common.empty')}</p>
            ) : (
              <div className="mt-3 space-y-3">
                {members.map((member) => {
                  const user = data.users.find((u) => u.id === member.userId)
                  const role = roles.find((r) => r.id === member.roleId)
                  return (
                    <div key={member.id} className="flex items-center justify-between gap-2 rounded-md bg-[var(--surface-muted)] p-3">
                      <div><p className="text-sm font-medium">{user?.name}</p><p className="muted-text text-xs">{role?.title}</p></div>
                      {manageable && <Link to={`/workspace/${project.id}`}><Button variant="link" size="sm">{t('teams.viewWorkspace')}</Button></Link>}
                    </div>
                  )
                })}
              </div>
            )}
          </Card>
          {!score && <Card className="p-5"><p className="muted-text text-sm">{t('projects.noAssessment')}</p><Link to="/onboarding/assessment"><Button size="sm" className="mt-3">{t('dashboard.startAssessment')}</Button></Link></Card>}
        </div>
      </div>

      <Modal
        open={Boolean(applyRole)}
        onClose={() => setApplyRole(null)}
        title={t('projects.applyTitle', { role: roles.find((r) => r.id === applyRole)?.title ?? '' })}
        footer={<><Button variant="secondary" onClick={() => setApplyRole(null)}>{t('common.cancel')}</Button><Button onClick={apply}>{t('common.submit')}</Button></>}
      >
        <p className="muted-text text-sm">{t('projects.applyNote')}</p>
        <Textarea className="mt-3" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
        {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
      </Modal>
    </AppShell>
  )
}

interface RoleDraft { id: string; title: string; description: string; slots: number; skills: { skillId: string; weight: number }[] }

export function ProjectCreatePage({ edit = false }: { edit?: boolean }) {
  const { id } = useParams()
  const { t } = useI18n()
  const navigate = useNavigate()
  const { data, currentUser, createProject, updateProject } = useStore()
  const existing = data.projects.find((p) => p.id === id)
  const [form, setForm] = useState({
    title: existing?.title ?? '', summary: existing?.summary ?? '', brief: existing?.brief ?? '',
    maxMembers: existing?.maxMembers ?? 4, communityId: existing?.communityId ?? '',
    startDate: existing?.startDate?.slice(0, 10) ?? '', endDate: existing?.endDate?.slice(0, 10) ?? '',
  })
  const [interests, setInterests] = useState<string[]>(existing?.interestIds ?? [])
  const [roles, setRoles] = useState<RoleDraft[]>(() => {
    if (!existing) return [{ id: uid('rd'), title: '', description: '', slots: 1, skills: [] }]
    return data.projectRoles.filter((r) => r.projectId === existing.id).map((r) => ({
      id: r.id, title: r.title, description: r.description, slots: r.slots,
      skills: data.roleSkills.filter((rs) => rs.roleId === r.id).map((rs) => ({ skillId: rs.skillId, weight: rs.weight })),
    }))
  })
  const [error, setError] = useState('')

  if (!currentUser) return null

  const setRole = (roleId: string, patch: Partial<RoleDraft>) => setRoles((list) => list.map((r) => r.id === roleId ? { ...r, ...patch } : r))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (edit && existing) {
      const result = updateProject(existing.id, {
        title: form.title, summary: form.summary, brief: form.brief, maxMembers: form.maxMembers,
        communityId: form.communityId || undefined,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
        interestIds: interests,
      })
      if (!result.success) return setError(result.error?.message ?? t('error.validation'))
      toast.success(t('common.save'))
      navigate(`/projects/${existing.id}`)
      return
    }
    const result = createProject({
      title: form.title, summary: form.summary, brief: form.brief, maxMembers: form.maxMembers,
      communityId: form.communityId || undefined,
      startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
      endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
      interestIds: interests,
      roles: roles.map((r) => ({ title: r.title, description: r.description, slots: r.slots, skills: r.skills })),
    })
    if (!result.success) return setError(result.error?.message ?? t('error.validation'))
    toast.success(t('toast.projectCreated'))
    navigate(`/projects/${result.data?.id}`)
  }

  return (
    <AppShell>
      <Link to={existing ? `/projects/${existing.id}` : '/projects'} className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-sm muted-text hover:text-[var(--text)]">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">{edit ? t('common.edit') : t('projects.new')}</h1>
      <form onSubmit={submit} className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-4 p-5 sm:p-6">
          <div>
            <Label htmlFor="title">{t('projects.titleField')}</Label>
            <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="summary">{t('projects.summaryField')}</Label>
            <Input id="summary" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="brief">{t('projects.briefField')}</Label>
            <Textarea id="brief" className="min-h-32" value={form.brief} onChange={(e) => setForm({ ...form, brief: e.target.value })} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="max">{t('projects.maxMembers')}</Label>
              <Input id="max" type="number" min={1} max={50} value={form.maxMembers} onChange={(e) => setForm({ ...form, maxMembers: Number(e.target.value) })} />
            </div>
            <div>
              <Label htmlFor="start">{t('projects.startDate')}</Label>
              <Input id="start" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="end">{t('projects.endDate')}</Label>
              <Input id="end" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
          <div>
            <Label htmlFor="community">{t('common.community')}</Label>
            <Select id="community" value={form.communityId} onChange={(e) => setForm({ ...form, communityId: e.target.value })}>
              <option value="">—</option>
              {data.communities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>{t('onboarding.step1')}</Label>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((interest) => (
                <button key={interest.id} type="button" onClick={() => setInterests((list) => list.includes(interest.id) ? list.filter((i) => i !== interest.id) : list.length < 3 ? [...list, interest.id] : list)} className={`focus-ring rounded-full border px-3 py-1.5 text-xs ${interests.includes(interest.id) ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200' : ''}`}>
                  {interest.name}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{t('projects.roles')}</h2>
              {!edit && <Button variant="secondary" size="sm" onClick={() => setRoles((list) => [...list, { id: uid('rd'), title: '', description: '', slots: 1, skills: [] }])}><Plus className="h-3.5 w-3.5" /> {t('projects.addRole')}</Button>}
            </div>
            <div className="mt-4 space-y-4">
              {roles.map((role) => (
                <div key={role.id} className="rounded-md border p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 space-y-2">
                      <Input className="h-9 text-sm" placeholder={t('projects.roleTitle')} value={role.title} onChange={(e) => setRole(role.id, { title: e.target.value })} disabled={edit} />
                      <Input className="h-9 text-sm" placeholder={t('common.description')} value={role.description} onChange={(e) => setRole(role.id, { description: e.target.value })} disabled={edit} />
                      <Select className="h-9 text-sm" value={role.slots} onChange={(e) => setRole(role.id, { slots: Number(e.target.value) })} disabled={edit}>
                        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {t('common.slots')}</option>)}
                      </Select>
                    </div>
                    {!edit && <Button variant="ghost" size="icon" onClick={() => setRoles((list) => list.filter((r) => r.id !== role.id))}><Trash2 className="h-4 w-4" /></Button>}
                  </div>
                  {!edit && (
                    <div className="mt-3">
                      <Label className="text-xs">{t('projects.selectSkills')}</Label>
                      <div className="flex flex-wrap gap-1.5">
                        {SKILLS.map((skill) => {
                          const selected = role.skills.find((s) => s.skillId === skill.id)
                          return (
                            <button key={skill.id} type="button" onClick={() => setRole(role.id, { skills: selected ? role.skills.filter((s) => s.skillId !== skill.id) : [...role.skills, { skillId: skill.id, weight: 3 }] })} className={`focus-ring rounded-md border px-2 py-1 text-[11px] ${selected ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200' : ''}`}>
                              {skill.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" className="flex-1">{t('common.save')}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>{t('common.cancel')}</Button>
          </div>
        </div>
      </form>
    </AppShell>
  )
}
