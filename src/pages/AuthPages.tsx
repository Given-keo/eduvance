import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, KeyRound, Mail } from 'lucide-react'
import { toast } from 'sonner'
import { Button, Card, Input, Label } from '@/components/ui'
import { PublicShell } from '@/components/layout/PublicShell'
import { useI18n } from '@/lib/i18n'
import { useStore } from '@/lib/data/store'
import { DEMO_CREDENTIALS } from '@/lib/data/seed'
import { SEMESTER_MAX, SEMESTER_MIN } from '@/lib/constants'

function AuthCard({ children }: { children: ReactNode }) {
  return (
    <PublicShell>
      <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12 sm:px-6">
        {children}
      </div>
    </PublicShell>
  )
}

export function LoginPage() {
  const { t } = useI18n()
  const { login, switchDemoUser } = useStore()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const redirect = searchParams.get('redirect')
  const safeRedirect = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = login(email, password)
    if (!result.success) {
      setError(result.error?.message ?? t('error.internal'))
      return
    }
    toast.success(t('toast.loginSuccess'))
    navigate(safeRedirect ?? (result.data?.emailVerified ? '/dashboard' : '/verify'))
  }

  const quickLogin = (role: 'student' | 'organizer' | 'admin') => {
    switchDemoUser(role)
    toast.success(t('toast.loginSuccess'))
    navigate(safeRedirect ?? '/dashboard')
  }

  return (
    <AuthCard>
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.loginTitle')}</h1>
        <p className="muted-text mt-2 text-sm">{t('auth.loginSubtitle')}</p>
      </div>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="email">{t('auth.email')}</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@eduvance.ac.id" required />
          </div>
          <div>
            <Label htmlFor="password">{t('auth.password')}</Label>
            <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" required />
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
          <Button type="submit" className="w-full">{t('auth.loginButton')} <ArrowRight className="h-4 w-4" /></Button>
        </form>
        <div className="mt-5 border-t pt-5">
          <p className="mb-3 text-center text-xs font-medium muted-text">{t('auth.demoAccounts')}</p>
          <div className="grid grid-cols-3 gap-2">
            {(['student', 'organizer', 'admin'] as const).map((role) => (
              <Button key={role} variant="secondary" size="sm" onClick={() => quickLogin(role)}>
                {role === 'student' ? t('landing.demoStudent') : role === 'organizer' ? t('landing.demoOrganizer') : t('landing.demoAdmin')}
              </Button>
            ))}
          </div>
          <p className="muted-text mt-3 text-center text-[11px]">
            {DEMO_CREDENTIALS.student.email} · {DEMO_CREDENTIALS.student.password}
          </p>
        </div>
      </Card>
      <p className="text-center text-sm muted-text">
        {t('auth.noAccount')} <Link to="/register" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">{t('nav.register')}</Link>
      </p>
    </AuthCard>
  )
}

export function RegisterPage() {
  const { t } = useI18n()
  const { register } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', campus: 'Universitas Nusantara Digital', major: 'Informatika', semester: 4 })
  const [error, setError] = useState('')

  const update = (key: keyof typeof form, value: string | number) => setForm((f) => ({ ...f, [key]: value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = register(form)
    if (!result.success) {
      setError(result.error?.message ?? t('error.validation'))
      return
    }
    toast.success(t('toast.registerSuccess'))
    navigate('/verify')
  }

  return (
    <AuthCard>
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight">{t('auth.registerTitle')}</h1>
        <p className="muted-text mt-2 text-sm">{t('auth.registerSubtitle')}</p>
      </div>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="name">{t('auth.name')}</Label>
            <Input id="name" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="email">{t('auth.email')}</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="nama@eduvance.ac.id" required />
          </div>
          <div>
            <Label htmlFor="password">{t('auth.password')}</Label>
            <Input id="password" type="password" value={form.password} onChange={(e) => update('password', e.target.value)} minLength={6} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="campus">{t('auth.campus')}</Label>
              <Input id="campus" value={form.campus} onChange={(e) => update('campus', e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="major">{t('auth.major')}</Label>
              <Input id="major" value={form.major} onChange={(e) => update('major', e.target.value)} required />
            </div>
          </div>
          <div>
            <Label htmlFor="semester">{t('auth.semester')}</Label>
            <Input id="semester" type="number" min={SEMESTER_MIN} max={SEMESTER_MAX} value={form.semester} onChange={(e) => update('semester', Number(e.target.value))} required />
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
          <Button type="submit" className="w-full">{t('auth.registerButton')}</Button>
        </form>
      </Card>
      <p className="text-center text-sm muted-text">
        {t('auth.hasAccount')} <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">{t('nav.login')}</Link>
      </p>
    </AuthCard>
  )
}

export function VerifyPage() {
  const { t } = useI18n()
  const { currentUser, data, verifyEmail, resendToken } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [token, setToken] = useState(params.get('token') ?? '')
  const [error, setError] = useState('')

  const demoTokens = data.verificationTokens.filter((x) => x.userId === currentUser?.id)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = verifyEmail(token)
    if (!result.success) {
      setError(result.error?.code === 'EXPIRED' ? t('auth.verifyExpired') : t('auth.verifyInvalid'))
      return
    }
    toast.success(t('auth.verifySuccess'))
    navigate('/onboarding/assessment')
  }

  return (
    <AuthCard>
      <div className="text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300"><Mail className="h-4 w-4" /></div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">{t('auth.verifyTitle')}</h1>
        <p className="muted-text mt-2 text-sm">{t('auth.verifySubtitle')}</p>
      </div>
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="token">{t('auth.token')}</Label>
            <Input id="token" value={token} onChange={(e) => setToken(e.target.value)} placeholder="token…" required />
          </div>
          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
          <Button type="submit" className="w-full"><CheckCircle2 className="h-4 w-4" /> {t('auth.verifyButton')}</Button>
          <Button variant="secondary" className="w-full" onClick={() => { resendToken(); toast.success(t('auth.resend')) }}>
            <KeyRound className="h-4 w-4" /> {t('auth.resend')}
          </Button>
        </form>
        <div className="mt-5 rounded-md border border-dashed p-4">
          <p className="text-xs font-semibold">{t('auth.checkEmail')}</p>
          {demoTokens.length === 0 ? (
            <p className="muted-text mt-1 text-xs">{t('common.empty')}</p>
          ) : (
            <div className="mt-2 space-y-1.5">
              {demoTokens.map((item) => (
                <button key={item.token} type="button" onClick={() => setToken(item.token)} className="focus-ring block w-full rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-left font-mono text-xs break-all">
                  {item.token}
                </button>
              ))}
            </div>
          )}
        </div>
      </Card>
    </AuthCard>
  )
}
