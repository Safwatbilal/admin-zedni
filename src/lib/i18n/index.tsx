import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_LOCALE, isLocale, LOCALE_STORAGE_KEY, localeDir, type Locale } from './config'
import { intlLocale, translate, type Vars } from './messages'

export type { Locale }
export { intlLocale, translate }

type LocaleContextValue = { locale: Locale; setLocale: (locale: Locale) => void }

const LocaleContext = createContext<LocaleContextValue | null>(null)

function savedLocale(): Locale {
  const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
  return isLocale(saved) ? saved : DEFAULT_LOCALE
}

/** اللغة الحالية للتطبيق كله؛ بتحط lang و dir على <html>. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(savedLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = localeDir(locale)
    document.title = translate(locale, 'meta.title')
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    localStorage.setItem(LOCALE_STORAGE_KEY, next)
    setLocaleState(next)
  }, [])

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>
}

function useLocaleContext() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider')
  return ctx
}

export function useLocale(): Locale {
  return useLocaleContext().locale
}

export function useSetLocale() {
  return useLocaleContext().setLocale
}

export function useDir(): 'rtl' | 'ltr' {
  return localeDir(useLocale())
}

/** نفس useT تبع student: `t("auth.login.submit")`، و`t("auth.register.resendIn", { seconds: 30 })`. */
export function useT() {
  const locale = useLocale()
  return useCallback((key: string, vars?: Vars) => translate(locale, key, vars), [locale])
}
