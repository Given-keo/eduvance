import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, CheckCircle2, FileText, Link2, Plus, UserRound, Users } from 'lucide-react'
import { toast } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { Avatar, Badge, Button, Card, EmptyState, Input, Label, Modal, Select, Textarea } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { canAccessWorkspace, canManageTask, canTransitionTask } from '@/lib/domain/permissions'
import { TASK_STATUSES } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import type { EvidenceType, TaskStatus } from '@/lib/types'

const statusTone = { TODO: 'neutral', IN_PROGRESS: 'blue', BLOCKED: 'rose', DONE: 'brand' } as const
const statusKey = { TODO: 'workspace.todo', IN_PROGRESS: 'workspace.inProgress', BLOCKED: 'workspace.blocked', DONE: 'workspace.done' } as const

export function WorkspacePage() {
  const { projectId } = useParams()
  const { t, language } = useI18n()
  const { data, currentUser, createTask, updateTaskStatus, assignTask, addEvidence } = useStore()
  const [selectedTask, setSelectedTask] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', dueAt: '' })
  const [evidenceForm, setEvidenceForm] = useState({ type: 'LINK' as EvidenceType, url: '', description: '', file: null as File | null, isPublic: false })
  const [error, setError] = useState('')

  const project = data.projects.find((p) => p.id === projectId)
  if (!project || !currentUser || !canAccessWorkspace(data, currentUser, project.id)) {
    return (
      <AppShell>
        <EmptyState icon={<Users className="h-8 w-8" />} title={t('workspace.noAccess')} action={<Link to="/projects"><Button>{t('common.back')}</Button></Link>} />
      </AppShell>
    )
  }

  const team = data.teams.find((t2) => t2.projectId === project.id)
  const members = data.teamMembers.filter((m) => m.teamId === team?.id)
  const tasks = data.tasks.filter((task) => task.projectId === project.id)
  const task = data.tasks.find((t2) => t2.id === selectedTask)
  const evidence = data.evidence.filter((e) => e.taskId === selectedTask)

  const submitTask = (e: FormEvent) => {
    e.preventDefault()
    const result = createTask(project.id, {
      title: taskForm.title, description: taskForm.description,
      assignedTo: taskForm.assignedTo || undefined,
      dueAt: taskForm.dueAt ? new Date(taskForm.dueAt).toISOString() : undefined,
    })
    if (!result.success) return setError(result.error?.message ?? t('error.validation'))
    toast.success(t('toast.taskCreated'))
    setAddOpen(false)
    setTaskForm({ title: '', description: '', assignedTo: '', dueAt: '' })
    setError('')
  }

  const submitEvidence = (e: FormEvent) => {
    e.preventDefault()
    if (!task) return
    const result = addEvidence(task.id, {
      type: evidenceForm.type,
      url: evidenceForm.url || undefined,
      description: evidenceForm.description || undefined,
      file: evidenceForm.file ?? undefined,
      isPublic: evidenceForm.isPublic,
    })
    if (!result.success) return setError(result.error?.message ?? t('error.validation'))
    toast.success(t('toast.evidenceAdded'))
    setEvidenceForm({ type: 'LINK', url: '', description: '', file: null, isPublic: false })
    setError('')
  }

  return (
    <AppShell>
      <Link to={`/projects/${project.id}`} className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-sm muted-text hover:text-[var(--text)]">
        <ArrowLeft className="h-4 w-4" /> {t('common.back')}
      </Link>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('workspace.title')}</h1>
          <p className="muted-text mt-1 text-sm">{project.title}</p>
        </div>
        <Button size="sm" onClick={() => { setError(''); setAddOpen(true) }}><Plus className="h-4 w-4" /> {t('workspace.addTask')}</Button>
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-3 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-brand-500" /> {t('workspace.members')}</div>
        <div className="flex flex-wrap gap-2">
          {members.map((member) => {
            const user = data.users.find((u) => u.id === member.userId)
            const role = data.projectRoles.find((r) => r.id === member.roleId)
            return (
              <div key={member.id} className="flex items-center gap-2 rounded-full bg-[var(--surface-muted)] py-1 pl-1 pr-3">
                <Avatar name={user?.name ?? 'User'} size="sm" />
                <div><p className="text-xs font-medium leading-tight">{user?.name}</p><p className="muted-text text-[10px] leading-tight">{role?.title}</p></div>
              </div>
            )
          })}
          {members.length === 0 && <span className="muted-text text-sm">{t('common.empty')}</span>}
        </div>
      </Card>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TASK_STATUSES.map((status) => {
          const columnTasks = tasks.filter((taskItem) => taskItem.status === status)
          return (
            <div key={status} className="rounded-lg bg-[var(--surface-muted)] p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-sm font-semibold">{t(statusKey[status])}</p>
                <Badge tone={statusTone[status]}>{columnTasks.length}</Badge>
              </div>
              <div className="space-y-2.5">
                {columnTasks.length === 0 && <p className="muted-text px-1 py-4 text-center text-xs">{t('common.empty')}</p>}
                {columnTasks.map((taskItem) => (
                  <button key={taskItem.id} type="button" onClick={() => { setSelectedTask(taskItem.id); setError('') }} className="focus-ring w-full rounded-md border bg-[var(--surface)] p-3 text-left">
                    <p className="text-sm font-medium">{taskItem.title}</p>
                    {taskItem.description && <p className="muted-text mt-1 line-clamp-2 text-xs">{taskItem.description}</p>}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      {taskItem.assignedTo ? (
                        <span className="flex items-center gap-1 text-[11px] muted-text"><UserRound className="h-3 w-3" />{data.users.find((u) => u.id === taskItem.assignedTo)?.name.split(' ')[0]}</span>
                      ) : <span className="muted-text text-[11px]">{t('workspace.unassigned')}</span>}
                      {taskItem.dueAt && <span className="muted-text flex items-center gap-1 text-[11px]"><CalendarDays className="h-3 w-3" />{formatDate(taskItem.dueAt, language, 'd MMM')}</span>}
                    </div>
                    {data.evidence.some((e) => e.taskId === taskItem.id) && (
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-200">
                        <FileText className="h-3 w-3" /> {data.evidence.filter((e) => e.taskId === taskItem.id).length}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={t('workspace.addTask')} footer={<><Button variant="secondary" onClick={() => setAddOpen(false)}>{t('common.cancel')}</Button><Button onClick={submitTask}>{t('common.save')}</Button></>}>
        <form onSubmit={submitTask} className="space-y-4">
          <div><Label htmlFor="task-title">{t('workspace.taskTitle')}</Label><Input id="task-title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required /></div>
          <div><Label htmlFor="task-desc">{t('workspace.taskDescription')}</Label><Textarea id="task-desc" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t('workspace.assignee')}</Label>
              <Select value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}>
                <option value="">{t('workspace.unassigned')}</option>
                {members.map((m) => <option key={m.id} value={m.userId}>{data.users.find((u) => u.id === m.userId)?.name}</option>)}
              </Select>
            </div>
            <div><Label>{t('workspace.dueDate')}</Label><Input type="date" value={taskForm.dueAt} onChange={(e) => setTaskForm({ ...taskForm, dueAt: e.target.value })} /></div>
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
        </form>
      </Modal>

      <Modal open={Boolean(task)} onClose={() => setSelectedTask(null)} title={task?.title ?? ''} footer={task && canManageTask(data, currentUser, task) ? (
        <>
          <Button variant="secondary" onClick={() => setSelectedTask(null)}>{t('common.close')}</Button>
          <Button onClick={() => {
            const next: TaskStatus = task.status === 'DONE' ? 'IN_PROGRESS' : 'DONE'
            const result = updateTaskStatus(task.id, next)
            if (!result.success) toast.error(result.error?.message ?? t('error.state'))
            else toast.success(next === 'DONE' ? t('workspace.completed') : t('common.save'))
          }}><CheckCircle2 className="h-4 w-4" /> {task.status === 'DONE' ? t('status.IN_PROGRESS_TASK') : t('workspace.markDone')}</Button>
        </>
      ) : <Button variant="secondary" onClick={() => setSelectedTask(null)}>{t('common.close')}</Button>}>
        {task && (
          <div className="space-y-5">
            <p className="muted-text whitespace-pre-line text-sm">{task.description}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>{t('common.status')}</Label>
                <Select value={task.status} onChange={(e) => {
                  const result = updateTaskStatus(task.id, e.target.value as TaskStatus)
                  if (!result.success) toast.error(result.error?.message ?? t('error.state'))
                }}>
                  {TASK_STATUSES.filter((s) => canTransitionTask(task.status, s)).map((s) => <option key={s} value={s}>{t(statusKey[s])}</option>)}
                </Select>
              </div>
              <div>
                <Label>{t('workspace.assignee')}</Label>
                <Select value={task.assignedTo ?? ''} onChange={(e) => {
                  const result = assignTask(task.id, e.target.value || undefined)
                  if (!result.success) toast.error(result.error?.message ?? t('error.forbidden'))
                }}>
                  <option value="">{t('workspace.unassigned')}</option>
                  {members.map((m) => <option key={m.id} value={m.userId}>{data.users.find((u) => u.id === m.userId)?.name}</option>)}
                </Select>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold">{t('workspace.evidence')}</h3>
              <div className="mt-3 space-y-2">
                {evidence.length === 0 && <p className="muted-text text-sm">{t('common.empty')}</p>}
                {evidence.map((item) => (
                  <div key={item.id} className="rounded-md bg-[var(--surface-muted)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        {item.type === 'LINK' ? <Link2 className="h-3.5 w-3.5 text-brand-500" /> : <FileText className="h-3.5 w-3.5 text-brand-500" />}
                        {t(`workspace.evidence${item.type.charAt(0)}${item.type.slice(1).toLowerCase()}` as 'workspace.evidenceLink')}
                      </div>
                      <Badge tone={item.isPublic ? 'brand' : 'neutral'}>{item.isPublic ? t('common.published') : t('common.draft')}</Badge>
                    </div>
                    {item.type === 'LINK' && item.url && <a href={item.url} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-brand-600 hover:underline dark:text-brand-400">{item.url}</a>}
                    {(item.type === 'TEXT' || item.type === 'FILE') && <p className="muted-text mt-1 text-xs">{item.description ?? item.fileName}</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <p className="muted-text text-[10px]">{data.users.find((u) => u.id === item.userId)?.name} · {formatDate(item.createdAt, language)}</p>
                      {item.userId === currentUser.id && (
                        <Link to={`/portfolio/new?task=${task.id}${item.id ? `&evidence=${item.id}` : ''}`} className="text-[11px] font-medium text-brand-600 hover:underline dark:text-brand-400">{t('workspace.shareToPortfolio')}</Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={submitEvidence} className="space-y-3 rounded-md border border-dashed p-4">
              <h3 className="text-sm font-semibold">{t('workspace.addEvidence')}</h3>
              <div className="flex gap-2">
                {(['LINK', 'TEXT', 'FILE'] as EvidenceType[]).map((type) => (
                  <Button key={type} type="button" size="sm" variant={evidenceForm.type === type ? 'primary' : 'secondary'} onClick={() => setEvidenceForm({ ...evidenceForm, type })}>
                    {t(`workspace.evidence${type.charAt(0)}${type.slice(1).toLowerCase()}` as 'workspace.evidenceLink')}
                  </Button>
                ))}
              </div>
              {evidenceForm.type === 'LINK' && <Input type="url" placeholder="https://…" value={evidenceForm.url} onChange={(e) => setEvidenceForm({ ...evidenceForm, url: e.target.value })} />}
              {evidenceForm.type === 'TEXT' && <Textarea value={evidenceForm.description} onChange={(e) => setEvidenceForm({ ...evidenceForm, description: e.target.value })} placeholder={t('workspace.evidenceNote')} />}
              {evidenceForm.type === 'FILE' && (
                <div>
                  <Input type="file" onChange={(e) => setEvidenceForm({ ...evidenceForm, file: e.target.files?.[0] ?? null })} />
                  <p className="muted-text mt-1 text-[11px]">{t('workspace.fileNote')}</p>
                </div>
              )}
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={evidenceForm.isPublic} onChange={(e) => setEvidenceForm({ ...evidenceForm, isPublic: e.target.checked })} />
                {t('portfolio.published')}
              </label>
              {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
              <Button type="submit" size="sm">{t('common.add')}</Button>
            </form>
          </div>
        )}
      </Modal>
    </AppShell>
  )
}
