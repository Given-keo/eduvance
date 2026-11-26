import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button, Card, Input, Label, Progress, Select, Textarea } from '@/components/ui'
import { AppShell } from '@/components/layout/AppShell'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { DAYS, DAY_LABEL, INTERESTS, LEVELS, MAX_INTERESTS, SKILLS } from '@/lib/constants'
import type { CommunicationPreference, DayOfWeek, SkillLevel } from '@/lib/types'
import { cn, formatMinute } from '@/lib/utils'

type InterestSelection = { interestId: string; weight: number }
type SkillSelection = { skillId: string; level: SkillLevel }
type AvailabilitySelection = { id: string; dayOfWeek: DayOfWeek; startMinute: number; endMinute: number; timezone: string }

const commOptions: CommunicationPreference[] = ['CHAT', 'VIDEO_CALL', 'ASYNC', 'IN_PERSON']

export function OnboardingPage() {
  const { t, language } = useI18n()
  const { currentUser, submitAssessment } = useStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [interests, setInterests] = useState<InterestSelection[]>([])
  const [skills, setSkills] = useState<SkillSelection[]>([])
  const [availability, setAvailability] = useState<AvailabilitySelection[]>([
    { id: 'new_1', dayOfWeek: 'MON', startMinute: 18 * 60, endMinute: 21 * 60, timezone: 'Asia/Jakarta' },
  ])
  const [communicationPref, setCommunicationPref] = useState<CommunicationPreference>(currentUser?.communicationPref ?? 'CHAT')
  const [bio, setBio] = useState(currentUser?.bio ?? '')
  const [error, setError] = useState('')

  const steps = [t('onboarding.step1'), t('onboarding.step2'), t('onboarding.step3'), t('onboarding.step4')]

  const toggleInterest = (id: string) => {
    if (interests.some((i) => i.interestId === id)) {
      setInterests(interests.filter((i) => i.interestId !== id))
      setError('')
      return
    }
    if (interests.length >= MAX_INTERESTS) {
      setError(t('onboarding.maxInterests'))
      return
    }
    setInterests([...interests, { interestId: id, weight: 5 - interests.length }])
    setError('')
  }

  const toggleSkill = (id: string) => {
    setSkills((current) => {
      if (current.some((s) => s.skillId === id)) return current.filter((s) => s.skillId !== id)
      return [...current, { skillId: id, level: 'INTERMEDIATE' }]
    })
  }

  const next = () => {
    if (step === 0 && interests.length === 0) return setError(t('onboarding.needOne'))
    if (step === 1 && skills.length === 0) return setError(t('onboarding.needOne'))
    if (step === 2 && availability.length === 0) return setError(t('onboarding.needOne'))
    setError('')
    setStep((s) => Math.min(s + 1, steps.length - 1))
  }

  const finish = () => {
    const result = submitAssessment({ interests, skills, availability, communicationPref, bio })
    if (!result.success) {
      setError(result.error?.message ?? t('error.validation'))
      return
    }
    toast.success(t('toast.assessmentSuccess'))
    navigate('/dashboard')
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">{t('onboarding.step', { current: step + 1, total: steps.length })}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{t('onboarding.title')}</h1>
          <p className="muted-text mt-2 text-sm">{t('onboarding.subtitle')}</p>
          <Progress className="mt-4" value={((step + 1) / steps.length) * 100} />
          <div className="mt-3 flex gap-2 text-[11px] font-medium">
            {steps.map((label, i) => (
              <span key={label} className={cn('flex-1', i <= step ? 'text-brand-600 dark:text-brand-400' : 'muted-text')}>
                {i + 1}. {label}
              </span>
            ))}
          </div>
        </div>

        <Card className="p-5 sm:p-7">
          {step === 0 && (
            <div>
              <h2 className="text-lg font-semibold">{t('onboarding.step1')}</h2>
              <p className="muted-text mt-1 text-sm">{t('onboarding.interestHint')}</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {INTERESTS.map((interest) => {
                  const selected = interests.find((i) => i.interestId === interest.id)
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => toggleInterest(interest.id)}
                      className={cn(
                        'focus-ring flex items-start gap-3 rounded-md border p-3 text-left transition-colors',
                        selected ? 'border-brand-500 bg-brand-50 dark:bg-brand-950' : 'hover:bg-[var(--surface-muted)]',
                      )}
                    >
                      <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border', selected && 'border-brand-600 bg-brand-600 text-white')}>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{interest.name}</span>
                        {interest.description && <span className="muted-text mt-0.5 block text-xs leading-snug">{interest.description}</span>}
                      </span>
                      {selected && <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-100">P{selected.weight}</span>}
                    </button>
                  )
                })}
              </div>
              {interests.length > 0 && (
                <div className="mt-4 space-y-2 rounded-md bg-[var(--surface-muted)] p-3">
                  {interests.map((item) => (
                    <div key={item.interestId} className="flex items-center gap-3 text-sm">
                      <span className="flex-1">{INTERESTS.find((i) => i.id === item.interestId)?.name}</span>
                      <Label htmlFor={`w-${item.interestId}`} className="mb-0">1–5</Label>
                      <Input id={`w-${item.interestId}`} type="number" min={1} max={5} className="h-8 w-16" value={item.weight} onChange={(e) => setInterests((list) => list.map((i) => i.interestId === item.interestId ? { ...i, weight: Number(e.target.value) } : i))} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-lg font-semibold">{t('onboarding.step2')}</h2>
              <p className="muted-text mt-1 text-sm">{t('onboarding.skillHint')}</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {SKILLS.map((skill) => {
                  const selected = skills.find((s) => s.skillId === skill.id)
                  return (
                    <div key={skill.id} className={cn('rounded-md border p-3', selected && 'border-brand-500 bg-brand-50 dark:bg-brand-950')}>
                      <button type="button" onClick={() => toggleSkill(skill.id)} className="focus-ring flex w-full items-center justify-between gap-2 text-left">
                        <span className="text-sm font-medium">{skill.name}</span>
                        <span className={cn('flex h-5 w-5 items-center justify-center rounded-md border', selected && 'border-brand-600 bg-brand-600 text-white')}>
                          {selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                      </button>
                      {selected && (
                        <Select className="mt-2 h-8 py-0 text-xs" value={selected.level} onChange={(e) => setSkills((list) => list.map((s) => s.skillId === skill.id ? { ...s, level: e.target.value as SkillLevel } : s))}>
                          {LEVELS.map((level) => <option key={level} value={level}>{t(`level.${level}` as const)}</option>)}
                        </Select>
                      )}
                      <p className="muted-text mt-1 text-[10px] uppercase tracking-wide">{skill.category}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-lg font-semibold">{t('onboarding.step3')}</h2>
              <p className="muted-text mt-1 text-sm">{t('onboarding.availabilityHint')}</p>
              <div className="mt-5 space-y-3">
                {availability.map((slot, index) => (
                  <div key={slot.id} className="grid grid-cols-2 gap-3 rounded-md border p-3 sm:grid-cols-4">
                    <div>
                      <Label>{t('onboarding.start')}</Label>
                      <Select value={slot.dayOfWeek} onChange={(e) => setAvailability((list) => list.map((s) => s.id === slot.id ? { ...s, dayOfWeek: e.target.value as DayOfWeek } : s))}>
                        {DAYS.map((day) => <option key={day} value={day}>{DAY_LABEL[day][language]}</option>)}
                      </Select>
                    </div>
                    <div>
                      <Label>{t('onboarding.start')}</Label>
                      <Input type="time" value={formatMinute(slot.startMinute)} onChange={(e) => {
                        const [h, m] = e.target.value.split(':').map(Number)
                        setAvailability((list) => list.map((s) => s.id === slot.id ? { ...s, startMinute: h * 60 + m } : s))
                      }} />
                    </div>
                    <div>
                      <Label>{t('onboarding.end')}</Label>
                      <Input type="time" value={formatMinute(slot.endMinute)} onChange={(e) => {
                        const [h, m] = e.target.value.split(':').map(Number)
                        setAvailability((list) => list.map((s) => s.id === slot.id ? { ...s, endMinute: h * 60 + m } : s))
                      }} />
                    </div>
                    <div className="flex items-end gap-2">
                      <Button variant="secondary" size="icon" onClick={() => setAvailability((list) => list.filter((s) => s.id !== slot.id))} aria-label={t('common.delete')}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <span className="muted-text text-xs">#{index + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Button variant="secondary" className="mt-3" onClick={() => setAvailability((list) => [...list, { id: `new_${Date.now()}`, dayOfWeek: 'SAT', startMinute: 9 * 60, endMinute: 12 * 60, timezone: 'Asia/Jakarta' }])}>
                <Plus className="h-4 w-4" /> {t('onboarding.addAvailability')}
              </Button>
              <p className="muted-text mt-3 text-xs">Asia/Jakarta · 18:00–21:00</p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold">{t('onboarding.step4')}</h2>
                <p className="muted-text mt-1 text-sm">{t('onboarding.commHint')}</p>
              </div>
              <div>
                <Label>{t('onboarding.step4')}</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {commOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setCommunicationPref(option)}
                      className={cn('focus-ring rounded-md border px-3 py-2.5 text-sm font-medium', communicationPref === option ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200' : 'hover:bg-[var(--surface-muted)]')}
                    >
                      {t(`comm.${option}` as const)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label htmlFor="bio">{t('onboarding.bio')}</Label>
                <Textarea id="bio" maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="..." />
              </div>
            </div>
          )}

          {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}

          <div className="mt-7 flex items-center justify-between border-t pt-5">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ArrowLeft className="h-4 w-4" /> {t('common.previous')}
            </Button>
            {step < steps.length - 1 ? (
              <Button onClick={next}>{t('common.next')} <ArrowRight className="h-4 w-4" /></Button>
            ) : (
              <Button onClick={finish}><Check className="h-4 w-4" /> {t('onboarding.done')}</Button>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
