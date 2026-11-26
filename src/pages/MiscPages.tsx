import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, FolderKanban, Users } from 'lucide-react'
import { PublicShell } from '@/components/layout/PublicShell'
import { Badge, Button, Card, EmptyState } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore, skillsForRole } from '@/lib/data/store'
import { formatDate } from '@/lib/utils'

export function PublicProjectPage() {
  const { slug } = useParams()
  const { t, language } = useI18n()
  const { data } = useStore()
  const project = data.projects.find((p) => p.slug === slug && ['OPEN', 'IN_PROGRESS', 'COMPLETED'].includes(p.status))
  if (!project) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-2xl px-4 py-16"><EmptyState icon={<FolderKanban className="h-8 w-8" />} title={t('error.notFound')} /></div>
      </PublicShell>
    )
  }
  const organizer = data.users.find((u) => u.id === project.organizerId)
  const roles = data.projectRoles.filter((r) => r.projectId === project.id)
  const members = data.teamMembers.filter((m) => data.teams.some((team) => team.id === m.teamId && team.projectId === project.id))

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link to="/projects" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-sm muted-text hover:text-[var(--text)]">
          <ArrowLeft className="h-4 w-4" /> {t('common.back')}
        </Link>
        <Card className="p-6 sm:p-9">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">{t(`status.${project.status}` as const)}</Badge>
            <span className="muted-text text-xs">{t('common.by')} {organizer?.name}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{project.title}</h1>
          <p className="muted-text mt-2 text-sm">{project.summary}</p>
          <div className="muted-text mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs">
            <span><Users className="mr-1 inline h-3.5 w-3.5" />{members.length}/{project.maxMembers} {t('common.members')}</span>
            <span><CalendarDays className="mr-1 inline h-3.5 w-3.5" />{formatDate(project.startDate, language)} — {formatDate(project.endDate, language)}</span>
          </div>
          <div className="mt-7 border-t pt-6">
            <h2 className="font-semibold">{t('projects.about')}</h2>
            <p className="muted-text mt-2 whitespace-pre-line text-sm leading-relaxed">{project.brief}</p>
          </div>
          <div className="mt-7 border-t pt-6">
            <h2 className="font-semibold">{t('projects.rolesNeeded')}</h2>
            <div className="mt-3 space-y-3">
              {roles.map((role) => (
                <div key={role.id} className="rounded-md border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{role.title}</p>
                    <Badge>{role.slots} {t('common.slots')}</Badge>
                  </div>
                  <p className="muted-text mt-1 text-xs">{role.description}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {skillsForRole(data, role.id).map(({ skill, weight }) => <Badge key={skill!.id} tone="blue">{skill!.name} · P{weight}</Badge>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-7 border-t pt-6">
            <Link to="/login"><Button>{t('common.open')} EDuvance</Button></Link>
          </div>
        </Card>
      </div>
    </PublicShell>
  )
}

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-20">
        <EmptyState icon={<FolderKanban className="h-8 w-8" />} title="404" description={t('error.notFound')} action={<Link to="/"><Button>{t('nav.home')}</Button></Link>} />
      </div>
    </PublicShell>
  )
}
