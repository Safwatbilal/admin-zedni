import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// نفس student: دمج كلاسات Tailwind بلا تعارض
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
