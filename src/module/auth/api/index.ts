import axios from 'axios'
import { api, API_URL } from '@/lib/api'
import type { LoginValues } from '../schema'
import type { AdminSession } from '../store/auth-store'

interface LoginResponse {
  userId: number
  email: string
  accessToken: string
  refreshToken: string
  user: { name: string; isStaff: boolean }
}

/** Staff sign-in (docs/backend-auth.md). A correct password on a non-staff account answers `auth.errors.notAdmin`. */
export const login = async ({ email, password, remember }: LoginValues): Promise<AdminSession> => {
  const { data } = await api.post<LoginResponse>('/admin/auth/login/', { email: email.trim(), password, remember })
  return {
    userId: data.userId,
    email: data.email,
    name: data.user?.name || data.email,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  }
}

/** Revokes the refresh token. Bypasses the interceptors: a failure here must not bounce the admin around. */
export const logout = async (refreshToken: string | null, accessToken: string | null) => {
  if (!refreshToken) return
  try {
    await axios.post(`${API_URL}/auth/logout/`, { refreshToken }, { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined })
  } catch {
    // The local session is cleared either way.
  }
}
