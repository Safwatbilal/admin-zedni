import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Grade } from '@/module/students/types'
import {
  cancelCode,
  createAd,
  createCode,
  createDiscount,
  deleteAd,
  deleteDiscount,
  getAds,
  getCodes,
  getDiscounts,
  getExamDates,
  getPrices,
  patchAd,
  patchDiscount,
  quoteCode,
  reorderAds,
  saveAd,
  saveDiscount,
  saveExamDate,
  savePrices,
} from '../api'
import type { Ad, AdInput, CodeRequest, CodeStatus, DiscountInput } from '../types'

const ADS = ['ads'] as const
const EXAM_DATES = ['exam-dates'] as const
const DISCOUNTS = ['discounts'] as const
const CODES = ['codes'] as const

export const useAdsList = () => useQuery({ queryKey: ADS, queryFn: getAds, select: (ads) => [...ads].sort((a, b) => a.order - b.order) })

export function useSaveAd(id?: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: AdInput) => (id ? saveAd(id, input) : createAd(input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADS }),
  })
}

export function useTogglePublished() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, published }: { id: number; published: boolean }) => patchAd(id, { published }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADS }),
  })
}

export function useDeleteAd() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: deleteAd, onSuccess: () => qc.invalidateQueries({ queryKey: ADS }) })
}

/** Moves at once on screen, then saves; a failed save reloads the real order. */
export function useReorderAds() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: reorderAds,
    onMutate: (ids) => {
      qc.setQueryData<Ad[]>(ADS, (ads) => ads?.map((ad) => ({ ...ad, order: ids.indexOf(ad.id) })))
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ADS }),
  })
}

export const useExamDates = () => useQuery({ queryKey: EXAM_DATES, queryFn: getExamDates })

export function useSaveExamDate() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: saveExamDate, onSuccess: () => qc.invalidateQueries({ queryKey: EXAM_DATES }) })
}

export const usePrices = (grade: Grade) => useQuery({ queryKey: ['prices', grade], queryFn: () => getPrices(grade) })

export function useSavePrices() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: savePrices, onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['prices', v.grade] }) })
}

export const useDiscounts = () => useQuery({ queryKey: DISCOUNTS, queryFn: getDiscounts })

export function useSaveDiscount(id?: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: DiscountInput) => (id ? saveDiscount(id, input) : createDiscount(input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: DISCOUNTS }),
  })
}

export function useToggleDiscount() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) => patchDiscount(id, { active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: DISCOUNTS }),
  })
}

/** Its discount ads are deleted with it, so the ads list reloads too. */
export function useDeleteDiscount() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteDiscount,
    onSuccess: () => Promise.all([qc.invalidateQueries({ queryKey: DISCOUNTS }), qc.invalidateQueries({ queryKey: ADS })]),
  })
}

// ── Selling ──

/** The price of a sale being typed; `null` until it's complete enough to ask. */
export const useQuote = (body: CodeRequest | null) =>
  useQuery({ queryKey: [...CODES, 'quote', body], queryFn: () => quoteCode(body!), enabled: !!body, placeholderData: keepPreviousData, staleTime: 30_000 })

export function useCreateCode() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: createCode, onSuccess: () => qc.invalidateQueries({ queryKey: CODES }) })
}

export const useCodes = (filters: { search: string; status: CodeStatus | ''; page: number }) =>
  useQuery({ queryKey: [...CODES, filters], queryFn: () => getCodes(filters), placeholderData: keepPreviousData })

export function useCancelCode() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: cancelCode, onSuccess: () => qc.invalidateQueries({ queryKey: CODES }) })
}
