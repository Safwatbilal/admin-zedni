import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// الثيم فاتح/غامق متل student (store/use-theme-store.tsx): كلاس .dark على <html>، محفوظ بالجهاز،
// والتبديل بموجة دائرية (view transition بـ index.css). index.html بيحط الكلاس قبل الرسم حتى ما يومض.

export type Theme = 'light' | 'dark'

export const applyThemeClass = (theme: Theme) => {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  // لون شريط الحالة/المتصفح بيمشي مع ثيم التطبيق
  const bg = getComputedStyle(root).getPropertyValue('--background').trim()
  if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg)
}

const applyWithWave = (theme: Theme, apply: () => void) => {
  const root = document.documentElement
  // الغامق بيطلع من الزاوية الفوق، الفاتح من التحت
  root.style.setProperty('--vt-origin-x', theme === 'dark' ? '0%' : '100%')
  root.style.setProperty('--vt-origin-y', theme === 'dark' ? '0%' : '100%')
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || typeof document.startViewTransition !== 'function') return apply()
  try {
    document.startViewTransition(apply)
  } catch {
    apply()
  }
}

export const useThemeStore = create<{ theme: Theme; setTheme: (t: Theme) => void; toggleTheme: () => void }>()(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (theme) => {
        if (theme === get().theme) return
        applyWithWave(theme, () => {
          applyThemeClass(theme)
          set({ theme })
        })
      },
      toggleTheme: () => get().setTheme(get().theme === 'light' ? 'dark' : 'light'),
    }),
    {
      name: 'zedni-admin:theme',
      onRehydrateStorage: () => (state) => {
        if (state) applyThemeClass(state.theme)
      },
    },
  ),
)
