import { Link } from 'react-router-dom'
import { Bookmark, BriefcaseBusiness, FolderKanban, Sparkles, Target, Users } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Badge, Button, Card, EmptyState, Progress, StatCard } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore, matchScoreFor } from '@/lib/data/store'
import { reasonLabel } from '@/lib/domain/reasons'
import { VISIBLE_PROJECT_STATUSES } from '@/lib/constants'
import { toast } from 'sonner'

export function DashboardPage() {
  const { t, language } = useI18n()
  const { data, currentUser, trackEvent } = useStore()

  if (!currentUser) return null

  const assessment = data.assessments.find((a) => a.userId === currentUser.id)
  const openProjects = data.projects.filter((p) => VISIBLE_PROJECT_STATUSES.includes(p.status))
  const recommendations = openProjects
    .map((project) => ({ project, score: matchScoreFor(data, currentUser.id, 'PROJECT', project.id) }))
    .sort((a, b) => (b.score?.score ?? 0) - (a.score?.score ?? 0))
    .slice(0, 5)

  const topProjectIds = new Set(recommendations.map((r) => r.project.id))
  const mySkillIds = new Set(data.userSkills.filter((s) => s.userId === currentUser.id).map((s) => s.skillId))
  const skillCounts = new Map<string, number>()
  data.roleSkills
    .filter((rs) => {
      const role = data.projectRoles.find((r) => r.id === rs.roleId)
      return role && topProjectIds.has(role.projectId) && !mySkillIds.has(rs.skillId)
    })
    .forEach((rs) => skillCounts.set(rs.skillId, (skillCounts.get(rs.skillId) ?? 0) + 1))
  const suggestedSkills = [...skillCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => ({ skill: data.skills.find((s) => s.id === id), count }))

  const activeRequests = data.joinRequests.filter((r) => r.userId === currentUser.id && r.status === 'PENDING').length
  const teams = new Set(data.teamMembers.filter((m) => m.userId === currentUser.id).map((m) => m.teamId)).size
  const published = data.portfolio.filter((p) => p.userId === currentUser.id && p.publishedAt).length

  const saveProject = (projectId: string) => {
    trackEvent('PROJECT_SAVE', projectId, { source: 'dashboard' })
    toast.success(t('projects.saved'))
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('dashboard.greeting', { name: currentUser.name.split(' ')[0] })}</h1>
          <p className="muted-text mt-1 text-sm">{t('dashboard.subtitle')}</p>
        </div>
        <Link to="/onboarding/assessment">
          <Button variant="secondary" size="sm">{assessment ? t('common.edit') : t('dashboard.startAssessment')}</Button>
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('dashboard.statProjects')} value={openProjects.length} icon={<FolderKanban className="h-4 w-4" />} />
        <StatCard label={t('dashboard.statApplied')} value={activeRequests} icon={<Target className="h-4 w-4" />} />
        <StatCard label={t('dashboard.statTeams')} value={teams} icon={<Users className="h-4 w-4" />} />
        <StatCard label={t('dashboard.statPortfolio')} value={published} icon={<BriefcaseBusiness className="h-4 w-4" />} />
      </div>

      {!assessment && (
        <Card className="mt-5 flex flex-col gap-4 border-brand-200 bg-brand-50/60 p-5 dark:border-brand-900 dark:bg-brand-950/40 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" />
            <div>
              <p className="font-semibold">{t('dashboard.completeProfile')}</p>
              <p className="muted-text mt-1 text-sm">{t('onboarding.subtitle')}</p>
            </div>
          </div>
          <Link to="/onboarding/assessment"><Button>{t('dashboard.startAssessment')}</Button></Link>
        </Card>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight">{t('dashboard.topProjects')}</h2>
            <Link to="/projects" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">{t('dashboard.viewAll')}</Link>
          </div>
          {recommendations.length === 0 ? (
            <EmptyState icon={<FolderKanban className="h-8 w-8" />} title={t('common.empty')} />
          ) : (
            <div className="space-y-3">
              {recommendations.map(({ project, score }, index) => (
                <Card key={project.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-200">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link to={`/projects/${project.id}`} className="focus-ring rounded font-semibold hover:text-brand-600 dark:hover:text-brand-400">{project.title}</Link>
                          <p className="muted-text mt-1 line-clamp-2 text-xs">{project.summary}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge tone="brand">{(score?.score ?? 0).toFixed(1)}%</Badge>
                          <Button variant="ghost" size="icon" onClick={() => saveProject(project.id)} aria-label={t('projects.saved')}>
                            <Bookmark className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <Progress className="mt-3" value={score?.score ?? 0} />
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {score?.reasons.slice(0, 3).map((reason) => (
                          <Badge key={reason}>{reasonLabel(reason, language)}</Badge>
                        ))}
                        {!score?.reasons.length && <span className="muted-text text-[11px]">{t('projects.noAssessment')}</span>}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold tracking-tight">{t('dashboard.topSkills')}</h2>
          <Card className="p-4">
            {suggestedSkills.length === 0 ? (
              <EmptyState icon={<Sparkles className="h-7 w-7" />} title={t('common.empty')} description={t('projects.noAssessment')} />
            ) : (
              <div className="space-y-4">
                {suggestedSkills.map(({ skill, count }, index) => (
                  <div key={skill?.id} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-sm font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-200">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{skill?.name}</p>
                      <p className="muted-text text-xs">{t('dashboard.whySkill', { count })}</p>
                    </div>
                    <Badge tone="amber">{skill?.category}</Badge>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 border-t pt-4">
              <p className="muted-text text-xs">{t('landing.footer')}</p>
            </div>
          </Card>
        </section>
      </div>
    </AppShell>
  )
}
