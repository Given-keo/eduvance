import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Check, Plus, ShieldCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { Badge, Button, Card, EmptyState, Input, Label, StatCard, Tabs, TabsList, TabsTrigger, Textarea } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { computeMetrics, TASK_DONE_THRESHOLD } from '@/lib/domain/metrics'
import { canManageProject, canReviewRequest } from '@/lib/domain/permissions'
import { formatDate } from '@/lib/utils'

type AdminTab = 'projects' | 'communities' | 'requests' | 'metrics'

export function AdminPage() {
  const { t, language } = useI18n()
  const { data, currentUser, reviewJoinRequest, createCommunity } = useStore()
  const [tab, setTab] = useState<AdminTab>('requests')
  const [communityForm, setCommunityForm] = useState({ name: '', description: '' })

  if (!currentUser) return null
  if (currentUser.role === 'STUDENT') {
    return (
      <AppShell>
        <EmptyState icon={<ShieldCheck className="h-8 w-8" />} title={t('admin.forbidden')} action={<Link to="/dashboard"><Button>{t('common.back')}</Button></Link>} />
      </AppShell>
    )
  }

  const isAdmin = currentUser.role === 'ADMIN'
  const projects = data.projects.filter((p) => isAdmin || canManageProject(currentUser, p))
  const communities = data.communities.filter((c) => isAdmin || c.organizerId === currentUser.id)
  const requests = data.joinRequests.filter((r) => isAdmin || canReviewRequest(data, currentUser, r))
  const pending = requests.filter((r) => r.status === 'PENDING')
  const metrics = computeMetrics(data)

  const chartData = [
    { label: t('admin.metricJoinShare').slice(0, 14), value: Number(metrics.joinedShare.toFixed(1)) },
    { label: t('admin.metricCompletedProjects').slice(0, 14), value: metrics.completedProjects },
    { label: t('admin.metricPortfolioLinks').slice(0, 14), value: metrics.portfolioLinks },
    { label: t('admin.metricBrowseToSave').slice(0, 14), value: Number(metrics.browseToSave.toFixed(1)) },
  ]

  return (
    <AppShell>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('admin.title')}</h1>
      <p className="muted-text mt-1 text-sm">{t('admin.subtitle')}</p>

      <Tabs value={tab} onChange={(v) => setTab(v as AdminTab)} className="mt-6">
        <TabsList className="mb-5 w-full">
          <TabsTrigger value="requests">{t('admin.tabRequests')} {pending.length > 0 && `(${pending.length})`}</TabsTrigger>
          <TabsTrigger value="projects">{t('admin.tabProjects')}</TabsTrigger>
          <TabsTrigger value="communities">{t('admin.tabCommunities')}</TabsTrigger>
          <TabsTrigger value="metrics">{t('admin.tabMetrics')}</TabsTrigger>
        </TabsList>

        {tab === 'requests' && (
          <div className="space-y-3">
            <h2 className="font-semibold">{t('admin.pendingRequests')}</h2>
            {pending.length === 0 ? (
              <EmptyState icon={<Check className="h-8 w-8" />} title={t('admin.noRequests')} />
            ) : pending.map((request) => {
              const user = data.users.find((u) => u.id === request.userId)
              const project = data.projects.find((p) => p.id === request.projectId)
              const role = data.projectRoles.find((r) => r.id === request.roleId)
              return (
                <Card key={request.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{user?.name} → {role?.title}</p>
                      <p className="muted-text mt-1 text-xs">{project?.title} · {formatDate(request.createdAt, language, 'd MMM yyyy · HH:mm')}</p>
                    </div>
                    <Badge tone="amber">{t('status.PENDING')}</Badge>
                  </div>
                  {request.message && <p className="muted-text mt-3 rounded-md bg-[var(--surface-muted)] p-3 text-sm">{request.message}</p>}
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" onClick={() => { const r = reviewJoinRequest(request.id, true); toast[r.success ? 'success' : 'error'](r.success ? t('toast.requestApproved') : r.error?.message ?? t('error.internal')) }}>
                      <Check className="h-3.5 w-3.5" /> {t('common.approve')}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => { const r = reviewJoinRequest(request.id, false); toast[r.success ? 'success' : 'error'](r.success ? t('toast.requestRejected') : r.error?.message ?? t('error.internal')) }}>
                      <X className="h-3.5 w-3.5" /> {t('common.reject')}
                    </Button>
                    {project && <Link to={`/projects/${project.id}`}><Button variant="link" size="sm">{t('common.view')}</Button></Link>}
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {tab === 'projects' && (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b bg-[var(--surface-muted)] text-left text-xs uppercase muted-text">
                <tr><th className="px-4 py-3">{t('common.title')}</th><th className="px-4 py-3">{t('common.status')}</th><th className="px-4 py-3">{t('common.members')}</th><th className="px-4 py-3">{t('common.date')}</th><th className="px-4 py-3" /></tr>
              </thead>
              <tbody>
                {projects.map((project) => {
                  const members = data.teamMembers.filter((m) => data.teams.some((team) => team.id === m.teamId && team.projectId === project.id)).length
                  return (
                    <tr key={project.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium">{project.title}</td>
                      <td className="px-4 py-3"><Badge tone={project.status === 'OPEN' ? 'brand' : 'neutral'}>{t(`status.${project.status}` as const)}</Badge></td>
                      <td className="px-4 py-3">{members}/{project.maxMembers}</td>
                      <td className="px-4 py-3 muted-text">{formatDate(project.createdAt, language)}</td>
                      <td className="px-4 py-3"><Link to={`/projects/${project.id}`}><Button variant="link" size="sm">{t('common.view')}</Button></Link></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
        )}

        {tab === 'communities' && (
          <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
            <Card className="p-5">
              <h2 className="font-semibold">{t('admin.newCommunity')}</h2>
              <form onSubmit={(e) => {
                e.preventDefault()
                const result = createCommunity({ ...communityForm, campus: currentUser.campus })
                if (!result.success) return toast.error(result.error?.message ?? t('error.validation'))
                toast.success(t('common.success'))
                setCommunityForm({ name: '', description: '' })
              }} className="mt-4 space-y-3">
                <div><Label htmlFor="cname">{t('admin.communityName')}</Label><Input id="cname" value={communityForm.name} onChange={(e) => setCommunityForm({ ...communityForm, name: e.target.value })} required /></div>
                <div><Label htmlFor="cdesc">{t('admin.communityDesc')}</Label><Textarea id="cdesc" value={communityForm.description} onChange={(e) => setCommunityForm({ ...communityForm, description: e.target.value })} /></div>
                <Button type="submit" size="sm"><Plus className="h-3.5 w-3.5" /> {t('common.add')}</Button>
              </form>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2">
              {communities.map((community) => (
                <Card key={community.id} className="p-4">
                  <p className="font-semibold">{community.name}</p>
                  <p className="muted-text mt-1 text-xs">{community.description}</p>
                  <p className="muted-text mt-3 text-[11px]">{data.projects.filter((p) => p.communityId === community.id).length} {t('nav.projects').toLowerCase()}</p>
                </Card>
              ))}
            </div>
          </div>
        )}

        {tab === 'metrics' && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label={t('admin.metricBrowseToSave')} value={`${metrics.browseToSave.toFixed(0)} m`} />
              <StatCard label={t('admin.metricJoinShare')} value={`${metrics.joinedShare.toFixed(0)}%`} />
              <StatCard label={t('admin.metricCompletedProjects')} value={metrics.completedProjects} />
              <StatCard label={t('admin.metricPortfolioLinks')} value={metrics.portfolioLinks} />
            </div>
            <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
              <Card className="p-5">
                <h2 className="font-semibold">{t('admin.tabMetrics')}</h2>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                      <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                      <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }} />
                      <Bar dataKey="value" fill="var(--color-brand-500)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
              <Card className="p-5">
                <h2 className="font-semibold">{t('admin.metricDef', { definition: 'Metric definitions' })}</h2>
                <ul className="mt-4 space-y-3 text-sm">
                  {[
                    [t('admin.metricBrowseToSave'), 'Median PROJECT_VIEW → PROJECT_SAVE per user (minutes).'],
                    [t('admin.metricJoinShare'), 'Unique students in TeamMember ÷ all students × 100.'],
                    [t('admin.metricCompletedProjects'), `All role slots filled AND ≥ ${TASK_DONE_THRESHOLD} DONE tasks.`],
                    [t('admin.metricPortfolioLinks'), 'Published entries linked to a public LINK evidence.'],
                    [t('admin.metricAssessmentDelta'), 'Latest minus first summed skill-level score, averaged across users.'],
                  ].map(([label, definition]) => (
                    <li key={label} className="rounded-md bg-[var(--surface-muted)] p-3">
                      <p className="text-xs font-semibold">{label}</p>
                      <p className="muted-text mt-1 text-xs">{definition}</p>
                    </li>
                  ))}
                </ul>
                <p className="muted-text mt-4 text-xs">{t('admin.dataNote')}</p>
                <div className="mt-3 rounded-md border border-dashed p-3 text-xs">
                  <span className="font-semibold">{t('admin.metricAssessmentDelta')}:</span> {metrics.assessmentDelta.toFixed(2)}
                </div>
              </Card>
            </div>
          </div>
        )}
      </Tabs>
    </AppShell>
  )
}
