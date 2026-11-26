import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BriefcaseBusiness, Check, Copy, ExternalLink, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { PublicShell } from '@/components/layout/PublicShell'
import { Badge, Button, Card, EmptyState, Input, Label, Select, Textarea } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { copyToClipboard, formatDate, publicUrl } from '@/lib/utils'

export function PortfolioPage() {
  const { t, language } = useI18n()
  const { data, currentUser, publishPortfolio } = useStore()
  if (!currentUser) return null

  const entries = data.portfolio.filter((p) => p.userId === currentUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('portfolio.title')}</h1>
          <p className="muted-text mt-1 text-sm">{t('portfolio.subtitle')}</p>
        </div>
        <Link to="/portfolio/new"><Button size="sm"><Plus className="h-4 w-4" /> {t('portfolio.new')}</Button></Link>
      </div>

      <p className="muted-text mt-4 text-xs">{t('portfolio.privateNote')}</p>

      {entries.length === 0 ? (
        <div className="mt-6"><EmptyState icon={<BriefcaseBusiness className="h-8 w-8" />} title={t('portfolio.empty')} action={<Link to="/portfolio/new"><Button>{t('portfolio.new')}</Button></Link>} /></div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {entries.map((entry) => (
            <Card key={entry.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <Badge tone={entry.publishedAt ? 'brand' : 'amber'}>{entry.publishedAt ? t('portfolio.published') : t('portfolio.draft')}</Badge>
                <span className="muted-text text-xs">{formatDate(entry.createdAt, language)}</span>
              </div>
              <Link to={`/portfolio/${entry.id}/edit`} className="focus-ring mt-3 rounded text-lg font-bold hover:text-brand-600 dark:hover:text-brand-400">{entry.title}</Link>
              <p className="muted-text mt-1.5 line-clamp-3 flex-1 text-sm">{entry.description}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                {entry.publishedAt ? (
                  <>
                    <Link to={`/p/${entry.publicSlug}`}><Button variant="secondary" size="sm"><ExternalLink className="h-3.5 w-3.5" /> {t('common.view')}</Button></Link>
                    <Button variant="ghost" size="sm" onClick={async () => {
                      const ok = await copyToClipboard(publicUrl(entry.publicSlug))
                      toast[ok ? 'success' : 'error'](ok ? t('common.copied') : t('common.error'))
                    }}><Copy className="h-3.5 w-3.5" /> {t('portfolio.copyUrl')}</Button>
                  </>
                ) : (
                  <Button size="sm" onClick={() => { publishPortfolio(entry.id); toast.success(t('portfolio.publishSuccess')) }}>
                    <Check className="h-3.5 w-3.5" /> {t('common.publish')}
                  </Button>
                )}
                <Link to={`/portfolio/${entry.id}/edit`}><Button variant="link" size="sm">{t('common.edit')}</Button></Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  )
}

export function PortfolioEditorPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { t } = useI18n()
  const navigate = useNavigate()
  const { data, currentUser, createPortfolio, updatePortfolio } = useStore()
  const existing = data.portfolio.find((p) => p.id === id)
  const [form, setForm] = useState({
    title: existing?.title ?? '',
    description: existing?.description ?? '',
    taskId: existing?.taskId ?? params.get('task') ?? '',
    evidenceId: existing?.evidenceId ?? params.get('evidence') ?? '',
  })
  const [error, setError] = useState('')
  if (!currentUser) return null

  const myTasks = data.tasks.filter((task) => task.assignedTo === currentUser.id || task.status === 'DONE')
  const myEvidence = data.evidence.filter((e) => e.userId === currentUser.id)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const input = { title: form.title, description: form.description, taskId: form.taskId || undefined, evidenceId: form.evidenceId || undefined }
    const result = existing ? updatePortfolio(existing.id, input) : createPortfolio(input)
    if (!result.success) return setError(result.error?.message ?? t('error.validation'))
    toast.success(existing ? t('common.save') : t('toast.portfolioCreated'))
    navigate('/portfolio')
  }

  return (
    <AppShell>
      <Link to="/portfolio" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-sm muted-text hover:text-[var(--text)]">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">{existing ? t('portfolio.edit') : t('portfolio.new')}</h1>
      <Card className="mt-5 max-w-2xl p-5 sm:p-7">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="title">{t('portfolio.entryTitle')}</Label>
            <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <Label htmlFor="desc">{t('portfolio.contribution')}</Label>
            <Textarea id="desc" className="min-h-32" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>{t('portfolio.linkTask')}</Label>
              <Select value={form.taskId} onChange={(e) => setForm({ ...form, taskId: e.target.value })}>
                <option value="">—</option>
                {myTasks.map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}
              </Select>
            </div>
            <div>
              <Label>{t('portfolio.linkEvidence')}</Label>
              <Select value={form.evidenceId} onChange={(e) => setForm({ ...form, evidenceId: e.target.value })}>
                <option value="">—</option>
                {myEvidence.map((e) => <option key={e.id} value={e.id}>{e.description ?? e.url ?? e.fileName}</option>)}
              </Select>
            </div>
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
          <div className="flex gap-2 border-t pt-4">
            <Button type="submit">{t('common.save')}</Button>
            <Button type="button" variant="secondary" onClick={() => navigate('/portfolio')}>{t('common.cancel')}</Button>
          </div>
        </form>
      </Card>
    </AppShell>
  )
}

export function PublicPortfolioPage() {
  const { slug } = useParams()
  const { t, language } = useI18n()
  const { data } = useStore()
  const entry = data.portfolio.find((p) => p.publicSlug === slug && p.publishedAt)
  const owner = data.users.find((u) => u.id === entry?.userId)
  if (!entry || !owner) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-2xl px-4 py-16"><EmptyState icon={<BriefcaseBusiness className="h-8 w-8" />} title={t('portfolio.notFound')} /></div>
      </PublicShell>
    )
  }
  const task = data.tasks.find((taskItem) => taskItem.id === entry.taskId)
  const evidence = data.evidence.find((e) => e.id === entry.evidenceId && e.isPublic)

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Card className="p-6 sm:p-9">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-lg font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-200">
              {owner.name.slice(0, 1)}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400">{t('portfolio.publicSubtitle')}</p>
              <h1 className="text-xl font-bold sm:text-2xl">{t('portfolio.publicTitle', { name: owner.name })}</h1>
              <p className="muted-text text-xs">{owner.major} · {owner.campus}</p>
            </div>
          </div>
          <div className="mt-8 border-t pt-7">
            <Badge tone="brand">{t('portfolio.published')}</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight">{entry.title}</h2>
            <p className="muted-text mt-3 whitespace-pre-line text-sm leading-relaxed">{entry.description}</p>
            <div className="muted-text mt-5 flex flex-wrap gap-x-5 gap-y-1 text-xs">
              <span>{t('common.date')}: {formatDate(entry.publishedAt, language)}</span>
              {task && <span>{t('common.detail')}: {task.title}</span>}
            </div>
            {evidence && (
              <div className="mt-6 rounded-md border p-4">
                <p className="text-sm font-semibold">{t('workspace.evidence')}</p>
                {evidence.type === 'LINK' && evidence.url && (
                  <a href={evidence.url} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-1.5 text-sm text-brand-600 hover:underline dark:text-brand-400">
                    {evidence.description ?? evidence.url} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {evidence.type === 'TEXT' && <p className="muted-text mt-2 text-sm">{evidence.description}</p>}
                {evidence.type === 'FILE' && <p className="muted-text mt-2 text-sm">{evidence.fileName}</p>}
              </div>
            )}
          </div>
        </Card>
      </div>
    </PublicShell>
  )
}
