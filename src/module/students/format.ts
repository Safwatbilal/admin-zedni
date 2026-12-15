import { intlLocale, type Locale } from '@/lib/i18n'

export const formatNumber = (locale: Locale, n: number) => new Intl.NumberFormat(intlLocale(locale)).format(n)

export const formatDate = (locale: Locale, iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat(intlLocale(locale), opts).format(new Date(iso))

/** "+963912345678" → "0912 345 678", the way students write it. */
export const formatPhone = (phone: string) => {
  const local = phone.replace(/^\+963/, '0')
  return local.length === 10 ? `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}` : phone
}
