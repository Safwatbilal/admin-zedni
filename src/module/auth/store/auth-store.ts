import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'

export interface AdminSession {
  userId: number
  email: string
  name: string
  accessToken: string
  refreshToken: string
}

type AuthStore = {
  userId: number | null
  email: string | null
  name: string | null
  accessToken: string | null
  refreshToken: string | null
  setSession: (session: AdminSession, remember: boolean) => void
  /** Refresh tokens rotate: always keep the newest pair. */
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void
  logout: () => void
}

const KEY = 'zedni-admin-auth'
const REMEMBER_KEY = 'zedni-admin-auth:remember'

/**
 * "Remember me" keeps the session in localStorage; without it the session lives in
 * sessionStorage and ends when the browser closes. The choice itself sits in localStorage.
 */
const remembered = () => localStorage.getItem(REMEMBER_KEY) !== '0'
const sessionStore: StateStorage = {
  getItem: (name) => (remembered() ? localStorage : sessionStorage).getItem(name),
  setItem: (name, value) => (remembered() ? localStorage : sessionStorage).setItem(name, value),
  removeItem: (name) => {
    localStorage.removeItem(name)
    sessionStorage.removeItem(name)
  },
}

const EMPTY = { userId: null, email: null, name: null, accessToken: null, refreshToken: null }

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      ...EMPTY,
      setSession: (session, remember) => {
        localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0')
        set(session)
      },
      setTokens: ({ accessToken, refreshToken }) => set({ accessToken, refreshToken }),
      logout: () => set(EMPTY),
    }),
    {
      name: KEY,
      version: 1,
      storage: createJSONStorage(() => sessionStore),
      partialize: ({ userId, email, name, accessToken, refreshToken }) => ({ userId, email, name, accessToken, refreshToken }),
    },
  ),
)

// Another tab signed in, rotated the tokens or signed out: take its saved session.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) void useAuthStore.persist.rehydrate()
})

export const useIsAuthenticated = () => useAuthStore((s) => !!s.accessToken)
