/** التطبيق عربي بس (قرار المستخدم 2026-12-12). البنية ضلت متل student لو احتجنا لغة تانية. */

export const LOCALES = ['ar'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'ar'

export const LOCALE_STORAGE_KEY = 'zedni-admin:lang'

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale)

export const localeDir = (locale: Locale): 'rtl' | 'ltr' => (locale === 'ar' ? 'rtl' : 'ltr')
