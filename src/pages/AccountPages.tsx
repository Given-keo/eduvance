import { useState, type FormEvent } from 'react'
import { Bell, CheckCheck, Clock, History, Mail, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { Avatar, Badge, Button, Card, EmptyState, Input, Label, Select, Textarea } from '@/components/ui'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { DAY_LABEL, SEMESTER_MAX, SEMESTER_MIN } from '@/lib/constants'
import { formatDate, formatMinute } from '@/lib/utils'
import type { CommunicationPreference } from '@/lib/types'

export function ProfilePage() {
  const { t, language } = useI18n()
  const { data, currentUser, updateProfile } = useStore()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: currentUser?.name ?? '', campus: currentUser?.campus ?? '', major: currentUser?.major ?? '',
    semester: currentUser?.semester ?? 4, bio: currentUser?.bio ?? '',
    communicationPref: currentUser?.communicationPref ?? 'CHAT' as CommunicationPreference,
  })
  if (!currentUser) return null

  const assessments = data.assessments.filter((a) => a.userId === currentUser.id).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
  const latest = assessments[0]
  const userSkills = data.userSkills.filter((s) => s.userId === currentUser.id)
  const interests = latest?.interests.map((i) => data.interests.find((x) => x.id === i.interestId)).filter(Boolean) ?? []

  const save = (e: FormEvent) => {
    e.preventDefault()
    const result = updateProfile(form)
    if (!result.success) return toast.error(result.error?.message ?? t('error.validation'))
    toast.success(t('toast.profileUpdated'))
    setEditing(false)
  }

  const commOptions: CommunicationPreference[] = ['CHAT', 'VIDEO_CALL', 'ASYNC', 'IN_PERSON']

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('profile.title')}</h1>
          <p className="muted-text mt-1 text-sm">{t('profile.subtitle')}</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setEditing(!editing)}>{editing ? t('common.cancel') : t('profile.edit')}</Button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <Card className="p-5 sm:p-6">
          {editing ? (
            <form onSubmit={save} className="space-y-4">
              <div><Label htmlFor="name">{t('auth.name')}</Label><Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label htmlFor="campus">{t('auth.campus')}</Label><Input id="campus" value={form.campus} onChange={(e) => setForm({ ...form, campus: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor="major">{t('auth.major')}</Label><Input id="major" value={form.major} onChange={(e) => setForm({ ...form, major: e.target.value })} /></div>
                <div><Label htmlFor="semester">{t('auth.semester')}</Label><Input id="semester" type="number" min={SEMESTER_MIN} max={SEMESTER_MAX} value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })} /></div>
              </div>
              <div>
                <Label>{t('onboarding.step4')}</Label>
                <Select value={form.communicationPref} onChange={(e) => setForm({ ...form, communicationPref: e.target.value as CommunicationPreference })}>
                  {commOptions.map((o) => <option key={o} value={o}>{t(`comm.${o}` as const)}</option>)}
                </Select>
              </div>
              <div><Label htmlFor="bio">{t('onboarding.bio')}</Label><Textarea id="bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div>
              <Button type="submit">{t('common.save')}</Button>
            </form>
          ) : (
            <div>
              <div className="flex items-center gap-4">
                <Avatar name={currentUser.name} size="lg" />
                <div>
                  <p className="text-lg font-bold">{currentUser.name}</p>
                  <p className="muted-text text-sm">{currentUser.email}</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge tone={currentUser.emailVerified ? 'brand' : 'amber'}>{currentUser.emailVerified ? t('common.verified') : t('common.unverified')}</Badge>
                <Badge tone="brand">{currentUser.role}</Badge>
              </div>
              <dl className="mt-5 space-y-3 border-t pt-5 text-sm">
                {[
                  [t('auth.campus'), currentUser.campus],
                  [t('auth.major'), currentUser.major],
                  [t('auth.semester'), String(currentUser.semester)],
                  [t('onboarding.step4'), t(`comm.${currentUser.communicationPref}` as const)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4"><dt className="muted-text">{label}</dt><dd className="text-right font-medium">{value}</dd></div>
                ))}
              </dl>
              {currentUser.bio && <p className="muted-text mt-5 border-t pt-5 text-sm leading-relaxed">{currentUser.bio}</p>}
            </div>
          )}
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-semibold">{t('profile.skills')}</h2>
            {userSkills.length === 0 ? <p className="muted-text mt-2 text-sm">{t('profile.noAssessment')}</p> : (
              <div className="mt-3 flex flex-wrap gap-2">
                {userSkills.map((s) => (
                  <Badge key={`${s.userId}-${s.skillId}`} tone="blue">
                    {data.skills.find((skill) => skill.id === s.skillId)?.name} · {t(`level.${s.level}` as const)}
                  </Badge>
                ))}
              </div>
            )}
            <h2 className="mt-6 font-semibold">{t('profile.interests')}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {interests.length === 0 ? <p className="muted-text text-sm">{t('profile.noAssessment')}</p> : interests.map((i) => <Badge key={i!.id} tone="brand">{i!.name}</Badge>)}
            </div>
            <h2 className="mt-6 font-semibold">{t('profile.availability')}</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {latest?.availability.length ? latest.availability.map((slot) => (
                <Badge key={slot.id}>{DAY_LABEL[slot.dayOfWeek][language]} · {formatMinute(slot.startMinute)}–{formatMinute(slot.endMinute)}</Badge>
              )) : <p className="muted-text text-sm">{t('profile.noAssessment')}</p>}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2"><History className="h-4 w-4 text-brand-500" /><h2 className="font-semibold">{t('profile.assessmentHistory')}</h2></div>
            {assessments.length === 0 ? <p className="muted-text mt-2 text-sm">{t('profile.noAssessment')}</p> : (
              <div className="mt-3 space-y-2">
                {assessments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-md bg-[var(--surface-muted)] p-3 text-sm">
                    <span className="font-medium">{t('profile.version', { version: a.version })}</span>
                    <span className="muted-text flex items-center gap-1.5 text-xs"><Clock className="h-3.5 w-3.5" />{formatDate(a.submittedAt, language)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  )
}

export function NotificationsPage() {
  const { t, language } = useI18n()
  const { data, currentUser, markNotificationRead, markAllNotificationsRead } = useStore()
  if (!currentUser) return null

  const notifications = data.notifications.filter((n) => n.userId === currentUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = notifications.filter((n) => !n.readAt).length

  const labelFor = (type: string, payload: Record<string, string>) => {
    if (type === 'JOIN_REQUEST_INCOMING') return t('notifications.newRequest', { project: payload.project ?? '' })
    if (type === 'JOIN_REQUEST_APPROVED') return t('notifications.approved', { project: payload.project ?? '' })
    if (type === 'JOIN_REQUEST_REJECTED') return t('notifications.rejected', { project: payload.project ?? '' })
    if (type === 'TASK_ASSIGNED') return t('notifications.taskAssigned', { task: payload.task ?? '' })
    return payload.note ?? type
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('notifications.title')}</h1>
          <p className="muted-text mt-1 text-sm">{t('notifications.subtitle')}</p>
        </div>
        {unread > 0 && <Button variant="secondary" size="sm" onClick={() => { markAllNotificationsRead(); toast.success(t('notifications.markAll')) }}><CheckCheck className="h-4 w-4" /> {t('notifications.markAll')}</Button>}
      </div>

      {notifications.length === 0 ? (
        <div className="mt-6"><EmptyState icon={<Bell className="h-8 w-8" />} title={t('notifications.empty')} /></div>
      ) : (
        <div className="mt-6 space-y-2">
          {notifications.map((n) => (
            <Card key={n.id} className={`flex items-start gap-3 p-4 ${!n.readAt ? 'border-brand-300 dark:border-brand-800' : ''}`}>
              <div className={`mt-0.5 rounded-md p-2 ${!n.readAt ? 'bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300' : 'bg-[var(--surface-muted)] muted-text'}`}>
                {n.type === 'SYSTEM' ? <Sparkles className="h-4 w-4" /> : n.type === 'TASK_ASSIGNED' ? <Bell className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{labelFor(n.type, n.payload)}</p>
                <p className="muted-text mt-1 text-xs">{formatDate(n.createdAt, language, 'd MMM yyyy · HH:mm')}</p>
              </div>
              {!n.readAt && <Button variant="link" size="sm" onClick={() => markNotificationRead(n.id)}>{t('notifications.markAll')}</Button>}
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  )
}
