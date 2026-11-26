import { type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Languages, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui'
import { useI18n, type TranslationKey } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useTheme } from '@/lib/theme'
import { useStore } from '@/lib/data/store'

export function PublicShell({ children }: { children: ReactNode }) {
  const { t, language, setLanguage } = useI18n()
  const { theme, toggle } = useTheme()
  const { currentUser, supabaseStatus } = useStore()
  const location = useLocation()
  const base = import.meta.env.VITE_BASE_PATH || '/'
  const logoHref = `${base.endsWith('/') ? base : `${base}/`}logo_eduvance.jpeg`
  const navLinks: Array<{ to: string; label: TranslationKey }> = [
    { to: '/explore/projects', label: 'landing.navProjects' },
    { to: '/explore/learn', label: 'landing.navLearn' },
    { to: '/explore/forum', label: 'landing.navForum' },
  ]

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-[var(--surface)]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="focus-ring flex items-center gap-2.5 rounded-md">
            <img src={logoHref} alt="EDuvance" className="h-9 w-9 rounded-md object-cover" />
            <span className="text-lg font-bold tracking-tight">EDuvance</span>
          </Link>
          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'focus-ring rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive || location.pathname.startsWith(`${item.to}/`)
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                      : 'muted-text hover:bg-[var(--surface-muted)] hover:text-[var(--text)]',
                  )
                }
              >
                {t(item.label)}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            {supabaseStatus?.connected && (
              <span className="mr-2 hidden items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-200 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                {t('common.liveMode')}
              </span>
            )}
            <Button variant="ghost" size="icon" onClick={() => setLanguage(language === 'id' ? 'en' : 'id')} aria-label="Switch language">
              <Languages className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            {currentUser ? (
              <Link to="/dashboard">
                <Button size="sm">{t('nav.dashboard')}</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm">{t('nav.login')}</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">{t('nav.register')}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <nav className="no-scrollbar flex gap-1 overflow-x-auto border-b px-4 py-2 md:hidden">
        {navLinks.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'focus-ring whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium',
                isActive || location.pathname.startsWith(`${item.to}/`)
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                  : 'muted-text',
              )
            }
          >
            {t(item.label)}
          </NavLink>
        ))}
      </nav>
      <main>{children}</main>
      <footer className="border-t py-6">
        <div className="mx-auto w-full max-w-[1280px] px-4 text-xs muted-text sm:px-6">
          © {new Date().getFullYear()} EDuvance · {t('landing.footer')}
        </div>
      </footer>
    </div>
  )
}
