import type { Grade } from '@/module/students/types'

// Home-screen ads of the student app. Contract: docs/backend-ads.md (the student side reads the same
// shape from GET /ads/; zedni-student src/module/home/ads.ts).

export const AD_KINDS = ['discount', 'offer', 'new', 'event', 'news'] as const
export type AdKind = (typeof AD_KINDS)[number]

export const TARGET_TYPES = ['subscribe', 'subject', 'lesson', 'page', 'url', 'none'] as const
export type TargetType = (typeof TARGET_TYPES)[number]

export const SUBJECTS = [
  'math',
  'science',
  'physics-chem',
  'physics',
  'chemistry',
  'biology',
  'arabic',
  'english',
  'french',
  'social',
  'philosophy',
  'history',
  'geography',
  'religion',
] as const
export type SubjectId = (typeof SUBJECTS)[number]

/** Subjects of each grade, in the student app's order (zedni-student module/home/data.ts). */
export const GRADE_SUBJECTS: Record<Grade, SubjectId[]> = {
  ninth: ['math', 'science', 'physics-chem', 'arabic', 'english', 'french', 'social', 'religion'],
  'bac-sci': ['math', 'physics', 'chemistry', 'biology', 'arabic', 'english', 'french', 'religion'],
  'bac-lit': ['arabic', 'philosophy', 'history', 'geography', 'english', 'french', 'religion'],
}

export type AdTarget =
  // `bundle: true` = every subject of the student's grade (no bundle is sold; the name stays for the API)
  | { type: 'subscribe'; subjects?: SubjectId[]; bundle?: boolean }
  | { type: 'subject'; subject: SubjectId }
  | { type: 'lesson'; lesson: string }
  | { type: 'page'; path: string }
  | { type: 'url'; url: string }
  | { type: 'none' }

/**
 * `card`: the app's ticket card, filled from the fields.
 * `html`: the admin's own HTML + Tailwind; `css` is compiled here on save (module/ads/html/compile.ts).
 */
export type AdDesign = 'card' | 'html'

// Ids are integers. Optional fields come back as null (or "" for text) from the API.
export type Ad = {
  id: number
  /** 'discount' = a discount ad: linked to `discountId`, shown only while that discount runs. Any other kind = a normal ad. */
  kind: AdKind
  title: string
  text?: string | null
  cta?: string | null
  /** kind=discount only. The ad carries no numbers: the admin writes them in the title; struck prices show in the subject list. */
  discountId?: number | null
  eventAt?: string | null
  /** Hidden before this; empty = right away. */
  startsAt?: string | null
  /** Normal ad: required. Discount ad: not sent, comes back as the discount's end (read-only). */
  endsAt?: string | null
  /** Empty = all grades. A discount ad: exactly [the discount's grade]. */
  grades?: Grade[]
  target: AdTarget
  design: AdDesign
  html?: string | null
  css?: string | null
  published: boolean
  /** Position in the carousel, 0 first. */
  order: number
}

export type AdInput = Omit<Ad, 'id' | 'order'>

export const NORMAL_KINDS = AD_KINDS.filter((k) => k !== 'discount')

export type ExamDate = {
  grade: Grade
  /** First paper of the exam, ISO with the Damascus offset. */
  at: string
  /** Shown to students as «approximate until the ministry announces the dates». */
  approximate: boolean
}

// ── Prices and discounts ──

/** Every price and amount is a multiple of this (SYP). */
export const PRICE_STEP = 50

/** GET/PUT /admin/prices/<grade>/. No bundle is sold, so `bundle` is always sent as null. */
export type GradePrices = {
  grade: Grade
  subjects: { subject: SubjectId; price: number }[]
  bundle: number | null
}

export type DiscountStatus = 'off' | 'scheduled' | 'running' | 'ended'

export type Discount = {
  id: number
  /** For the admin only, e.g. «خصم الشتاء». */
  name: string
  /** Set on creation, never changes. */
  grade: Grade
  /** null = every subject of the grade. */
  subjects: SubjectId[] | null
  /** percent: the same % off every covered subject. amount: SYP off, typed per subject (at most its price). */
  type: 'percent' | 'amount'
  percent?: number | null
  amounts?: Partial<Record<SubjectId, number>> | null
  startsAt?: string | null
  /** Required: discounts end by date only. */
  endsAt: string
  active: boolean
  /** Read-only, worked out by the backend. */
  status: DiscountStatus
  createdAt: string
}

export type DiscountInput = Omit<Discount, 'id' | 'status' | 'createdAt' | 'endsAt'> & { endsAt?: string }

// ── Selling: activation codes (POST /admin/codes/quote/, /admin/codes/) ──

export type CodeRequest = { phone: string; grade: Grade; bundle: false; subjects: SubjectId[] }

export type CodeLine = {
  subject: SubjectId | null
  /** Price before discounts */
  listPrice: number
  /** What the student pays for this line */
  price: number
  /** The discount applied; `id` is null once that discount is deleted */
  discount: { id: number | null; name: string } | null
}

export type Quote = { lines: CodeLine[]; listPrice: number; price: number }

export type CodeStatus = 'pending' | 'activated' | 'cancelled'

export type Code = Quote & {
  id: number
  /** 10 characters, no 0/O or 1/I */
  code: string
  phone: string
  grade: Grade
  bundle: boolean
  status: CodeStatus
  createdAt: string
  createdBy: string
  activatedAt: string | null
  student: { id: number; fullName: string } | null
  cancelledAt: string | null
}
