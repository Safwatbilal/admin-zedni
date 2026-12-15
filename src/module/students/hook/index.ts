import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getSignups, getStats, getStudents } from '../api'
import type { StudentFilters } from '../types'

export const useStudentStats = () => useQuery({ queryKey: ['students', 'stats'], queryFn: getStats })

export const useSignups = (days: number) => useQuery({ queryKey: ['students', 'signups', days], queryFn: () => getSignups(days), placeholderData: keepPreviousData })

export const useStudents = (filters: StudentFilters) =>
  useQuery({ queryKey: ['students', 'list', filters], queryFn: () => getStudents(filters), placeholderData: keepPreviousData })
