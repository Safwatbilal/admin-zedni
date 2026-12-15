import { api, type Paginated } from '@/lib/api'
import type { SignupDay, StudentFilters, StudentRow, StudentStats } from '../types'

export const PAGE_SIZE = 20

export const getStats = async () => (await api.get<StudentStats>('/admin/students/stats/')).data

export const getSignups = async (days: number) => (await api.get<{ days: SignupDay[] }>('/admin/students/signups/', { params: { days } })).data.days

export const getStudents = async ({ search, grade, page }: StudentFilters) =>
  (
    await api.get<Paginated<StudentRow>>('/admin/students/', {
      params: { search: search.trim() || undefined, grade: grade || undefined, page, pageSize: PAGE_SIZE },
    })
  ).data
