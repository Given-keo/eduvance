import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MessagesSquare,
  Pin,
  Plus,
  Send,
} from 'lucide-react'
import { toast } from 'sonner'
import { PublicShell } from '@/components/layout/PublicShell'
import { Avatar, Badge, Button, Card, EmptyState, Input, Label, Modal, Select, Textarea } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { formatDate } from '@/lib/utils'

const container = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6'

function authorName(users: { id: string; name: string }[], id: string) {
  return users.find((user) => user.id === id)?.name ?? 'EDuvance'
}

export function ForumPage() {
  const { t, language } = useI18n()
  const { data, currentUser, createForumThread } = useStore()
  const navigate = useNavigate()
  const [category, setCategory] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ categoryId: 'fc_general', title: '', body: '', tags: '', projectId: '' })
  const [error, setError] = useState('')

  const threads = data.forumThreads
    .filter((thread) => !category || thread.categoryId === category)
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.createdAt.localeCompare(a.createdAt))

  const openComposer = () => {
    if (!currentUser) {
      toast.info(t('forum.guestNew'))
      navigate(`/login?redirect=${encodeURIComponent('/explore/forum')}`)
      return
    }
    setError('')
    setOpen(true)
  }

  const submit = () => {
    const result = createForumThread({
      categoryId: form.categoryId,
      title: form.title,
      body: form.body,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      projectId: form.projectId || undefined,
    })
    if (!result.success) {
      setError(result.error?.message ?? t('error.validation'))
      return
    }
    toast.success(t('forum.newSuccess'))
    setOpen(false)
    setForm({ categoryId: 'fc_general', title: '', body: '', tags: '', projectId: '' })
    navigate(`/explore/forum/${result.data?.id}`)
  }

  return (
    <PublicShell>
      <div className={`${container} py-8`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
              <MessagesSquare className="h-3.5 w-3.5" /> {t('forum.threads', { count: data.forumThreads.length })}
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{t('forum.title')}</h1>
            <p className="muted-text mt-1 text-sm">{t('forum.subtitle')}</p>
          </div>
          <Button onClick={openComposer}>
            {currentUser ? <Plus className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            {currentUser ? t('forum.new') : t('forum.guestNew')}
          </Button>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(220px,25%)_minmax(0,1fr)]">
          <Card className="h-fit overflow-hidden p-0">
            <div className="border-b px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide muted-text">{t('forum.categories')}</p>
            </div>
            <button
              type="button"
              onClick={() => setCategory('')}
              className={`focus-ring flex w-full items-center justify-between border-b px-4 py-2.5 text-left text-sm transition-colors last:border-b-0 ${!category ? 'bg-brand-50 font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'muted-text hover:bg-[var(--surface-muted)]'}`}
            >
              {t('forum.allCategories')}
              <span className="text-[11px] tabular-nums">{data.forumThreads.length}</span>
            </button>
            {data.forumCategories.map((item) => {
              const count = data.forumThreads.filter((thread) => thread.categoryId === item.id).length
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategory(item.id)}
                  className={`focus-ring block w-full border-b px-4 py-2.5 text-left transition-colors last:border-b-0 ${category === item.id ? 'bg-brand-50 dark:bg-brand-900/40' : 'hover:bg-[var(--surface-muted)]'}`}
                >
                  <span className={`flex items-center justify-between text-sm ${category === item.id ? 'font-semibold text-brand-700 dark:text-brand-200' : 'font-medium'}`}>
                    {language === 'id' ? item.name.id : item.name.en}
                    <span className="text-[11px] font-normal tabular-nums muted-text">{count}</span>
                  </span>
                  <span className="meta-text mt-0.5 block text-[11px] leading-relaxed">{language === 'id' ? item.description.id : item.description.en}</span>
                </button>
              )
            })}
          </Card>

          <Card className="overflow-hidden p-0">
            {threads.length === 0 && <EmptyState icon={<MessagesSquare className="h-6 w-6" />} title={t('forum.noThreads')} />}
            {threads.map((thread) => {
              const author = authorName(data.users, thread.authorId)
              const replies = data.forumReplies.filter((reply) => reply.threadId === thread.id).length
              const categoryName = data.forumCategories.find((item) => item.id === thread.categoryId)
              return (
                <Link key={thread.id} to={`/explore/forum/${thread.id}`} className="focus-ring block border-b px-4 py-4 transition-colors last:border-b-0 hover:bg-[var(--surface-muted)] sm:px-5">
                  <div className="flex items-start gap-3">
                    <Avatar name={author} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {thread.pinned && <Badge tone="brand"><Pin className="h-3 w-3" /> {t('forum.pinned')}</Badge>}
                        {categoryName && <Badge tone="neutral">{language === 'id' ? categoryName.name.id : categoryName.name.en}</Badge>}
                      </div>
                      <h2 className="mt-1.5 text-base font-semibold leading-snug">{thread.title}</h2>
                      <p className="muted-text mt-1 line-clamp-2 text-sm">{thread.body}</p>
                      <p className="meta-text mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                        <span>{t('forum.byAuthor')} <strong className="text-[var(--text)]">{author}</strong></span>
                        <span>{formatDate(thread.createdAt, language)}</span>
                        <span className="inline-flex items-center gap-1"><MessagesSquare className="h-3 w-3" />{t('forum.replies', { count: replies })}</span>
                      </p>
                    </div>
                    <ArrowRight className="meta-text mt-1 h-4 w-4 shrink-0" />
                  </div>
                </Link>
              )
            })}
          </Card>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t('forum.new')}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>{t('common.cancel')}</Button><Button onClick={submit}>{t('forum.post')}</Button></>}
      >
        <div className="space-y-3">
          <div>
            <Label htmlFor="thread-title">{t('forum.newTitle')}</Label>
            <Input id="thread-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="thread-category">{t('forum.categoryField')}</Label>
            <Select id="thread-category" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {data.forumCategories.map((item) => <option key={item.id} value={item.id}>{language === 'id' ? item.name.id : item.name.en}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="thread-body">{t('forum.newBody')}</Label>
            <Textarea id="thread-body" className="min-h-28" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="thread-tags">{t('forum.tagsField')}</Label>
              <Input id="thread-tags" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="riset, desain" />
            </div>
            <div>
              <Label htmlFor="thread-project">{t('forum.relatedProject')}</Label>
              <Select id="thread-project" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                <option value="">—</option>
                {data.projects.filter((project) => project.status !== 'DRAFT').map((project) => (
                  <option key={project.id} value={project.id}>{project.title}</option>
                ))}
              </Select>
            </div>
          </div>
          {error && <p className="rounded bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-200">{error}</p>}
        </div>
      </Modal>
    </PublicShell>
  )
}

export function ForumThreadPage() {
  const { threadId } = useParams()
  const { t, language } = useI18n()
  const { data, currentUser, createForumReply, toggleForumReplyLike } = useStore()
  const navigate = useNavigate()
  const [reply, setReply] = useState('')
  const thread = data.forumThreads.find((item) => item.id === threadId)

  if (!thread) {
    return (
      <PublicShell>
        <div className={`${container} py-12`}>
          <EmptyState icon={<MessagesSquare className="h-6 w-6" />} title={t('forum.threadNotFound')} action={<Link to="/explore/forum"><Button>{t('common.back')}</Button></Link>} />
        </div>
      </PublicShell>
    )
  }

  const author = authorName(data.users, thread.authorId)
  const category = data.forumCategories.find((item) => item.id === thread.categoryId)
  const project = data.projects.find((item) => item.id === thread.projectId)
  const replies = data.forumReplies.filter((item) => item.threadId === thread.id)

  const submitReply = () => {
    if (!currentUser) {
      toast.info(t('forum.guestReply'))
      navigate(`/login?redirect=${encodeURIComponent(`/explore/forum/${thread.id}`)}`)
      return
    }
    const result = createForumReply(thread.id, reply)
    if (!result.success) {
      toast.error(result.error?.message ?? t('error.validation'))
      return
    }
    toast.success(t('forum.replySuccess'))
    setReply('')
  }

  const like = (id: string) => {
    if (!currentUser) {
      toast.info(t('forum.guestReply'))
      navigate(`/login?redirect=${encodeURIComponent(`/explore/forum/${thread.id}`)}`)
      return
    }
    toggleForumReplyLike(id)
  }

  return (
    <PublicShell>
      <div className={`${container} max-w-[960px] py-8`}>
        <Link to="/explore/forum" className="focus-ring mb-4 inline-flex items-center gap-1.5 rounded text-xs muted-text hover:text-[var(--text)]">
          <ArrowLeft className="h-4 w-4" /> {t('common.back')}
        </Link>

        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            {category && <Badge tone="brand">{language === 'id' ? category.name.id : category.name.en}</Badge>}
            {thread.pinned && <Badge tone="brand"><Pin className="h-3 w-3" /> {t('forum.pinned')}</Badge>}
            {project && <Link to={`/explore/projects/${project.id}`} className="focus-ring rounded"><Badge tone="neutral">{project.title}</Badge></Link>}
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">{thread.title}</h1>
          <p className="meta-text mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-2"><Avatar name={author} size="sm" />{t('forum.byAuthor')} <strong className="text-[var(--text)]">{author}</strong></span>
            <span>{formatDate(thread.createdAt, language)}</span>
          </p>
          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed">{thread.body}</p>
          {thread.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {thread.tags.map((tag) => <Badge key={tag} tone="neutral">#{tag}</Badge>)}
            </div>
          )}
        </Card>

        <div className="mt-5">
          <h2 className="text-base font-bold">{t('forum.replies', { count: replies.length })}</h2>
          <Card className="mt-2 overflow-hidden p-0">
            {replies.map((item) => {
              const name = authorName(data.users, item.authorId)
              const liked = Boolean(currentUser && item.likes.includes(currentUser.id))
              return (
                <div key={item.id} className="flex items-start gap-3 border-b px-4 py-4 last:border-b-0 sm:px-5">
                  <Avatar name={name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{name} <span className="meta-text ml-2 text-[11px] font-normal">{formatDate(item.createdAt, language)}</span></p>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed">{item.body}</p>
                  </div>
                  <Button variant={liked ? 'primary' : 'ghost'} size="sm" onClick={() => like(item.id)} aria-label={t('forum.like')}>
                    <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} /> {item.likes.length}
                  </Button>
                </div>
              )
            })}
          </Card>

          <Card className="mt-3 p-4 sm:p-5">
            <Label htmlFor="reply">{t('forum.replyAction')}</Label>
            <Textarea id="reply" value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('forum.replyPlaceholder')} />
            <div className="mt-2 flex justify-end">
              <Button size="sm" onClick={submitReply}>
                {currentUser ? t('forum.replyAction') : t('forum.guestReply')} <Send className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </PublicShell>
  )
}
