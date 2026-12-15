import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useIsAuthenticated } from '@/module/auth/store/auth-store'

/** The whole console needs a staff session; guests go to the login page and come back after. */
export function AdminRoute({ children }: { children: ReactNode }) {
  const authed = useIsAuthenticated()
  const { pathname, search } = useLocation()
  if (!authed) return <Navigate to={`/auth/login?next=${encodeURIComponent(pathname + search)}`} replace />
  return <>{children}</>
}

/** A signed-in admin never sees the login page. */
export function PublicRoute({ children }: { children: ReactNode }) {
  return useIsAuthenticated() ? <Navigate to="/students" replace /> : <>{children}</>
}
