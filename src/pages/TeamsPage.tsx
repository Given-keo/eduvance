import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Users } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Badge, Button, Card, EmptyState } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { formatDate } from '@/lib/utils'

export function TeamsPage() {
  const { t, language } = useI18n()
  const { data, currentUser } = useStore()
  if (!currentUser) return null

  const memberships = data.teamMembers.filter((m) => m.userId === currentUser.id)
  const teams = memberships.map((m) => {
    const team = data.teams.find((t2) => t2.id === m.teamId)
    const project = data.projects.find((p) => p.id === team?.projectId)
    const role = data.projectRoles.find((r) => r.id === m.roleId)
    return { membership: m, team, project, role }
  }).filter((x) => x.team && x.project)

  const canAccess = (projectId: string) => {
    const project = data.projects.find((p) => p.id === projectId)
    return project?.organizerId === currentUser.id || currentUser.role === 'ADMIN' || memberships.some((m) => data.teams.some((t2) => t2.id === m.teamId && t2.projectId === projectId))
  }

  return (
    <AppShell>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('teams.title')}</h1>
      <p className="muted-text mt-1 text-sm">{t('teams.subtitle')}</p>

      {teams.length === 0 ? (
        <div className="mt-6"><EmptyState icon={<Users className="h-8 w-8" />} title={t('teams.noTeams')} action={<Link to="/projects"><Button>{t('nav.projects')}</Button></Link>} /></div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {teams.map(({ membership, team, project, role }) => (
            <Card key={membership.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-brand-600 dark:text-brand-400">{team!.name}</p>
                  <Link to={`/projects/${project!.id}`} className="focus-ring mt-1 block rounded text-lg font-bold hover:text-brand-600 dark:hover:text-brand-400">{project!.title}</Link>
                </div>
                <Badge tone={team!.status === 'ACTIVE' ? 'brand' : 'amber'}>{t(`status.${team!.status}` as const)}</Badge>
              </div>
              <p className="muted-text mt-2 line-clamp-2 text-sm">{project!.summary}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs muted-text">
                <span><strong className="text-[var(--text)]">{t('teams.myRole')}:</strong> {role?.title}</span>
                <span><CalendarDays className="mr-1 inline h-3.5 w-3.5" />{t('teams.joinedAt')} {formatDate(membership.joinedAt, language)}</span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-4">
                <span className="muted-text text-xs">{data.tasks.filter((task) => task.projectId === project!.id).length} task</span>
                {canAccess(project!.id) && (
                  <Link to={`/workspace/${project!.id}`}>
                    <Button size="sm">{t('teams.viewWorkspace')} <ArrowRight className="h-3.5 w-3.5" /></Button>
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  )
}
