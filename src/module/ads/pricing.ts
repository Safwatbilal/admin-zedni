import { PRICE_STEP, type DiscountInput, type SubjectId } from './types'

// The backend's price rules, here only for the discount editor's preview (what the student will pay).

/** Percent discounts round down to the price step (50 SYP). */
const round = (n: number) => Math.floor(n / PRICE_STEP) * PRICE_STEP

/** Subjects this discount covers, given the grade's subjects. */
export const coveredSubjects = (d: Pick<DiscountInput, 'subjects'>, all: SubjectId[]) => d.subjects ?? all

/** New price of one subject under the discount; undefined = the discount doesn't touch it. */
export function discountedPrice(d: Pick<DiscountInput, 'subjects' | 'type' | 'percent' | 'amounts'>, subject: SubjectId, price: number) {
  if (d.subjects && !d.subjects.includes(subject)) return undefined
  if (d.type === 'percent') return d.percent ? round(price * (1 - d.percent / 100)) : undefined
  const off = d.amounts?.[subject]
  // Never below zero: an amount over the price is refused by the form and the backend
  return off ? Math.max(0, price - off) : undefined
}

/** A price or amount the backend accepts: a whole multiple of 50. */
export const onStep = (n: number) => Number.isInteger(n) && n % PRICE_STEP === 0
