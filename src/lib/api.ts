import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/module/auth/store/auth-store'

/**
 * The one HTTP client (same shape as zedni-student's lib/api.ts): attaches the access token,
 * refreshes it once on a 401 and turns error responses into `ApiError`s whose `message` is an i18n key.
 */
export const API_URL = (import.meta.env.VITE_API_URL || 'https://api-dev.zedni.189-31-40-140.sslip.io/api/v1').replace(/\/$/, '')

export const api = axios.create({ baseURL: API_URL })

export class ApiError extends Error {
  code: string
  status: number
  fields: Record<string, string>
  /** 429: seconds until the next try is allowed. */
  retryAfter?: number

  constructor(code: string, status: number, fields: Record<string, string> = {}, retryAfter?: number) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.fields = fields
    this.retryAfter = retryAfter
  }
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

api.interceptors.request.use((cfg) => {
  const token = useAuthStore.getState().accessToken
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

/** A 401 from these is about the credentials sent, never an expired access token. */
const AUTH_ENDPOINT = /\/(admin\/auth\/login|auth\/token\/refresh|auth\/logout)\/?$/

class SessionExpired extends Error {}

// Concurrent 401s share one refresh call: refresh tokens rotate, a second call would fail.
let refreshing: Promise<string> | null = null

function refreshAccessToken(staleToken: string | null): Promise<string> {
  refreshing ??= (async () => {
    const { accessToken, refreshToken, setTokens, logout } = useAuthStore.getState()
    if (accessToken && accessToken !== staleToken) return accessToken
    if (!refreshToken) throw new SessionExpired()
    try {
      const { data } = await axios.post<{ accessToken: string; refreshToken: string }>(`${API_URL}/auth/token/refresh/`, { refreshToken })
      setTokens(data)
      return data.accessToken
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 401) {
        logout()
        throw new SessionExpired()
      }
      throw e
    }
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

type ErrorBody = { code?: string; fields?: Record<string, string>; retryAfter?: number }

api.interceptors.response.use(undefined, async (failure: AxiosError<ErrorBody>) => {
  let error = failure
  const original = error.config as RetryConfig | undefined

  if (error.response?.status === 401 && original && !original._retry && !AUTH_ENDPOINT.test(original.url ?? '') && useAuthStore.getState().refreshToken) {
    original._retry = true
    const sent = String(original.headers.Authorization ?? '').replace(/^Bearer /, '') || null
    try {
      original.headers.Authorization = `Bearer ${await refreshAccessToken(sent)}`
      return await api(original)
    } catch (e) {
      if (e instanceof ApiError) throw e
      if (!(e instanceof SessionExpired) && axios.isAxiosError(e)) error = e as typeof failure
    }
  }
  // A staff session that lost its staff rights: sign out.
  if (error.response?.status === 403 && (error.response.data as ErrorBody | undefined)?.code === 'auth.errors.notAdmin') useAuthStore.getState().logout()

  const status = error.response?.status ?? 0
  // A missing route, a crash or a deploy answers HTML, not JSON: treat it as a generic error.
  const raw = error.response?.data
  const body: ErrorBody | undefined = raw && typeof raw === 'object' ? raw : undefined
  const code = body?.code ?? (status === 0 ? 'errors.network' : status === 404 ? 'errors.notFound' : status === 429 ? 'errors.rateLimited' : 'errors.server')
  const header = Number(error.response?.headers?.['retry-after'])
  throw new ApiError(code, status, body?.fields ?? {}, body?.retryAfter ?? (Number.isFinite(header) && header > 0 ? header : undefined))
})
