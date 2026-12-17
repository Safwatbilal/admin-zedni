import { NavLink, Outlet } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import type { iconName } from '@/assets/icons/iconRenderer/types'
import ZedniLogo from '@/components/ZedniLogo'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useLogout } from '@/module/auth/hook'
import { useAuthStore } from '@/module/auth/store/auth-store'

const NAV: { to: string; label: string; icon: iconName }[] = [
  { to: '/students', label: 'nav.students', icon: 'users_outlined' },
  { to: '/codes', label: 'nav.codes', icon: 'cart_outlined' },
  { to: '/prices', label: 'nav.prices', icon: 'bundle_outlined' },
  { to: '/discounts', label: 'nav.discounts', icon: 'tag_outlined' },
  { to: '/ads', label: 'nav.ads', icon: 'announcement_outlined' },
  { to: '/exam-dates', label: 'nav.examDates', icon: 'hourglass_outlined' },
]

/** Side rail on the start side + the page. */
export default function AdminShell() {
  const t = useT()
  const logout = useLogout()
  const name = useAuthStore((s) => s.name)
  const email = useAuthStore((s) => s.email)

  return (
    <div className="flex min-h-dvh bg-muted/40">
      <aside className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col border-e border-border bg-background">
        <div className="flex h-16 items-center gap-2 px-5">
          <ZedniLogo className="h-6 w-auto text-foreground" color="currentColor" />
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{t('nav.badge')}</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
                  isActive ? 'bg-primary/10 font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <IconRenderer name={item.icon} width={18} height={18} />
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <div className="px-2 pb-2">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <IconRenderer name="logout_outlined" width={18} height={18} />
            {t('nav.logout')}
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}
