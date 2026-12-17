import { api, type Paginated } from '@/lib/api'
import type { Grade } from '@/module/students/types'
import type { Ad, AdInput, Code, CodeRequest, CodeStatus, Discount, DiscountInput, ExamDate, GradePrices, Quote } from '../types'

// Zedni backend reply on prices, discounts, ads and exam dates (2026-12-16), live on dev.
// Editors save the whole object with PUT; a single switch (published, active) is a PATCH.

export const getAds = async () => (await api.get<Ad[]>('/admin/ads/')).data

export const createAd = async (input: AdInput) => (await api.post<Ad>('/admin/ads/', input)).data

export const saveAd = async (id: number, input: AdInput) => (await api.put<Ad>(`/admin/ads/${id}/`, input)).data

export const patchAd = async (id: number, input: Partial<AdInput>) => (await api.patch<Ad>(`/admin/ads/${id}/`, input)).data

export const deleteAd = async (id: number) => {
  await api.delete(`/admin/ads/${id}/`)
}

/** The full new order, first ad first. */
export const reorderAds = async (ids: number[]) => {
  await api.post('/admin/ads/reorder/', { ids })
}

export const getExamDates = async () => (await api.get<ExamDate[]>('/admin/exam-dates/')).data

export const saveExamDate = async ({ grade, ...body }: ExamDate) => (await api.put<ExamDate>(`/admin/exam-dates/${grade}/`, body)).data

export const getPrices = async (grade: Grade) => (await api.get<GradePrices>(`/admin/prices/${grade}/`)).data

export const savePrices = async ({ grade, ...body }: GradePrices) => (await api.put<GradePrices>(`/admin/prices/${grade}/`, body)).data

export const getDiscounts = async () => (await api.get<Discount[]>('/admin/discounts/')).data

export const createDiscount = async (input: DiscountInput) => (await api.post<Discount>('/admin/discounts/', input)).data

export const saveDiscount = async (id: number, input: DiscountInput) => (await api.put<Discount>(`/admin/discounts/${id}/`, input)).data

export const patchDiscount = async (id: number, input: Partial<DiscountInput>) => (await api.patch<Discount>(`/admin/discounts/${id}/`, input)).data

export const deleteDiscount = async (id: number) => {
  await api.delete(`/admin/discounts/${id}/`)
}

// ── Selling ──

/** What this sale costs now, line by line (running discounts included). Saves nothing. */
export const quoteCode = async (body: CodeRequest) => (await api.post<Quote>('/admin/codes/quote/', body)).data

/** Sells: the backend sets the price and returns the code to send. */
export const createCode = async (body: CodeRequest) => (await api.post<Code>('/admin/codes/', body)).data

export const CODES_PAGE_SIZE = 20

export const getCodes = async ({ search, status, page }: { search: string; status: CodeStatus | ''; page: number }) =>
  (
    await api.get<Paginated<Code>>('/admin/codes/', {
      params: { search: search.trim() || undefined, status: status || undefined, page, pageSize: CODES_PAGE_SIZE },
    })
  ).data

/** Only before activation (409 store.errors.codeUsed after). */
export const cancelCode = async (id: number) => (await api.post<Code>(`/admin/codes/${id}/cancel/`)).data
