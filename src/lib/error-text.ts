import { ApiError } from '@/lib/api'
import type { Vars } from '@/lib/i18n/messages'

type T = (key: string, vars?: Vars) => string

/** A wait in seconds as words: "30 seconds", "5 minutes", "2 hours". */
export function waitText(t: T, seconds: number): string {
  if (seconds < 60) return t('time.seconds', { count: Math.max(1, Math.ceil(seconds)) })
  if (seconds < 3600) return t('time.minutes', { count: Math.ceil(seconds / 60) })
  return t('time.hours', { count: Math.ceil(seconds / 3600) })
}

/**
 * The text to show for an API error, with the values some errors carry:
 * `retryAfter` on 429.
 */
export function errorText(t: T, error: unknown): string {
  if (!(error instanceof ApiError)) return t('common.genericError')
  if (error.code === 'errors.rateLimited' && error.retryAfter) return t('errors.rateLimitedFor', { time: waitText(t, error.retryAfter) })
  return t(error.code)
}
