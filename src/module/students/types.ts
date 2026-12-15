export type Grade = 'ninth' | 'bac-sci' | 'bac-lit'
export const GRADES: Grade[] = ['ninth', 'bac-sci', 'bac-lit']

/** GET /admin/students/stats/ (docs/backend-students.md §2) */
export interface StudentStats {
  total: number
  newToday: number
  new7d: number
  new30d: number
  active7d: number
  byGrade: { grade: Grade; count: number }[]
}

/** GET /admin/students/signups/ (§3): one row per day, zero days included */
export interface SignupDay {
  date: string // YYYY-MM-DD
  count: number
}

/** GET /admin/students/ (§4) */
export interface StudentRow {
  id: number
  fullName: string
  phone: string
  grade: Grade
  createdAt: string
  lastActiveAt: string | null
}

export interface StudentFilters {
  search: string
  grade: Grade | ''
  page: number
}
