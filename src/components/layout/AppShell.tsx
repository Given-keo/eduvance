import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Database,
  FolderKanban,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Moon,
  ShieldCheck,
  Sun,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useI18n, type TranslationKey } from '@/lib/i18n'
import { useTheme } from '@/lib/theme'
import { useStore } from '@/lib/data/store'
import { Avatar, Button } from '@/components/ui'
import { cn } from '@/lib/utils'

const navItems: Array<{ to: string; label: TranslationKey; icon: typeof LayoutDashboard }> = [
  { to: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'nav.projects', icon: FolderKanban },
  { to: '/explore/learn', label: 'nav.learn', icon: BookOpen },
  { to: '/explore/forum', label: 'nav.forum', icon: MessagesSquare },
  { to: '/teams', label: 'nav.teams', icon: Users },
  { to: '/portfolio', label: 'nav.portfolio', icon: BriefcaseBusiness },
  { to: '/notifications', label: 'nav.notifications', icon: Bell },
  { to: '/admin', label: 'nav.admin', icon: ShieldCheck },
]

export function AppShell({ children }: { children: ReactNode }) {
  const { t, language, setLanguage } = useI18n()
  const { theme, toggle } = useTheme()
  const { currentUser, data, logout, supabaseStatus } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const unread = data.notifications.filter((n) => n.userId === currentUser?.id && !n.readAt).length
  const visibleNav = navItems.filter((item) => item.to !== '/admin' || currentUser?.role !== 'STUDENT')
  const base = import.meta.env.VITE_BASE_PATH || '/'
  const logoHref = `${base.endsWith('/') ? base : `${base}/`}logo_eduvance.jpeg`

  const handleLogout = () => {
    logout()
    toast.success(t('nav.logout'))
    navigate('/')
  }

  const navList = (
    <nav className="flex flex-col gap-1">
      {visibleNav.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              cn(
                'focus-ring flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                isActive || location.pathname.startsWith(`${item.to}/`)
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                  : 'muted-text hover:bg-[var(--surface-muted)] hover:text-[var(--text)]',
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{t(item.label)}</span>
            {item.to === '/notifications' && unread > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>
            )}
          </NavLink>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-[var(--surface)] px-4 py-5 lg:flex">
        <Link to="/dashboard" className="focus-ring mb-7 flex items-center gap-3 rounded-md px-2">
          <img src={logoHref} alt="EDuvance" className="h-10 w-10 rounded-md object-cover" />
          <div>
            <p className="text-base font-bold tracking-tight">EDuvance</p>
            <p className="muted-text text-[11px]">Grow through projects</p>
          </div>
        </Link>
        {navList}
        <div className="mt-auto space-y-3">
          <div className="rounded-md border p-3">
            <div className="flex items-center gap-2 text-xs font-medium">
              <Database className="h-3.5 w-3.5 text-brand-500" />
              {supabaseStatus?.connected ? t('common.liveMode') : t('common.demoMode')}
            </div>
            <p className="muted-text mt-1 text-[11px] leading-relaxed">{supabaseStatus?.message ?? t('common.loading')}</p>
          </div>
          {currentUser && (
            <div className="flex items-center gap-2 rounded-md bg-[var(--surface-muted)] p-2.5">
              <Avatar name={currentUser.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold">{currentUser.name}</p>
                <p className="muted-text truncate text-[11px]">{currentUser.role}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout} aria-label={t('nav.logout')}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b bg-[var(--surface)]">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </Button>
            <Link to="/dashboard" className="focus-ring flex items-center gap-2 rounded-md lg:hidden">
              <img src={logoHref} alt="EDuvance" className="h-8 w-8 rounded-md object-cover" />
              <span className="font-bold">EDuvance</span>
            </Link>
            <div className="ml-auto flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
                aria-label="Switch language"
                title={language === 'id' ? 'English' : 'Bahasa Indonesia'}
              >
                <Languages className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Link to="/notifications" className="relative">
                <Button variant="ghost" size="icon" aria-label={t('nav.notifications')}>
                  <Bell className="h-4 w-4" />
                </Button>
                {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-600" />}
              </Link>
              <Link to="/profile" className="ml-1 hidden sm:block">
                <Avatar name={currentUser?.name ?? 'User'} size="sm" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] px-4 py-6 pb-24 sm:px-6 lg:py-8 lg:pb-8">{children}</main>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <div className="surface absolute inset-y-0 left-0 w-72 p-4">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src={logoHref} alt="EDuvance" className="h-9 w-9 rounded-md object-cover" />
                <span className="font-bold">EDuvance</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X className="h-4 w-4" />
              </Button>
            </div>
            {navList}
            {currentUser && (
              <Button variant="secondary" className="mt-6 w-full" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> {t('nav.logout')}
              </Button>
            )}
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-[var(--surface)] px-2 py-1.5 lg:hidden">
        {visibleNav.slice(0, 5).map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'focus-ring flex flex-1 flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium',
                  isActive ? 'text-brand-600 dark:text-brand-300' : 'muted-text',
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{t(item.label).split(' ')[0]}</span>
            </NavLink>
          )
        })}
        <Link to="/profile" className="focus-ring flex flex-1 flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium muted-text">
          <UserIcon className="h-4 w-4" />
          <span>{t('nav.profile').split(' ')[0]}</span>
        </Link>
      </nav>
    </div>
  )
}
