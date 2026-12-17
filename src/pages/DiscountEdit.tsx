import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiError } from '@/lib/api'
import { errorText } from '@/lib/error-text'
import { useT } from '@/lib/i18n'
import { Chip, DateTime, Field, NumberField, Segmented } from '@/module/ads/components/FormParts'
import { useDiscounts, usePrices, useSaveDiscount } from '@/module/ads/hook'
import { coveredSubjects, discountedPrice, onStep } from '@/module/ads/pricing'
import { GRADE_SUBJECTS, PRICE_STEP, type Discount, type DiscountInput, type SubjectId } from '@/module/ads/types'
import { Panel, Skeleton } from '@/module/students/components/Panel'
import { GRADES } from '@/module/students/types'

const EMPTY: DiscountInput = { name: '', grade: 'ninth', subjects: null, type: 'percent', percent: 20, active: true }

/** The editable part of a discount (status and createdAt are the server's) */
const toInput = ({ id: _id, status: _status, createdAt: _createdAt, ...rest }: Discount): DiscountInput => rest

/** /discounts/new and /discounts/:id */
export default function DiscountEdit() {
  const t = useT()
  const { id } = useParams()
  const { data, isPending } = useDiscounts()
  const existing = id ? data?.find((d) => d.id === Number(id)) : undefined
  const title = t(id ? 'discounts.edit' : 'discounts.new')

  let body: ReactNode
  if (id && isPending) body = <Skeleton className="h-96 w-full rounded-2xl" />
  else if (id && !existing) body = <p className="text-sm text-muted-foreground">{t('errors.notFound')}</p>
  else body = <DiscountForm key={id ?? 'new'} id={existing?.id} initial={existing ? toInput(existing) : EMPTY} />

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-6 lg:p-8">
      <div className="flex items-center gap-3">
        <Link to="/discounts" aria-label={t('common.back')} className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted">
          <IconRenderer name="arrow_right_outlined" width={18} height={18} />
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      {body}
    </div>
  )
}

function DiscountForm({ id, initial }: { id?: number; initial: DiscountInput }) {
  const t = useT()
  const navigate = useNavigate()
  const save = useSaveDiscount(id)
  const [d, setD] = useState<DiscountInput>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (patch: Partial<DiscountInput>) => setD((x) => ({ ...x, ...patch }))
  const { data: prices } = usePrices(d.grade)
  const all = GRADE_SUBJECTS[d.grade]
  const covered = coveredSubjects(d, all)
  const priceOf = (s: SubjectId) => prices?.subjects.find((p) => p.subject === s)?.price

  const validate = () => {
    const e: Record<string, string> = {}
    if (!d.name.trim()) e.name = 'validation.required'
    if (d.subjects && !d.subjects.length) e.subjects = 'discounts.errors.subjects'
    if (d.type === 'percent' && !(d.percent && d.percent >= 1 && d.percent <= 99)) e.percent = 'ads.errors.percent'
    if (d.type === 'amount') {
      if (covered.some((s) => !d.amounts?.[s])) e.amounts = 'discounts.errors.amounts'
      else if (covered.some((s) => !onStep(d.amounts![s]!))) e.amounts = 'validation.priceStep'
      // The amount off can't go past the subject's price (no negative prices)
      else if (covered.some((s) => d.amounts![s]! > (priceOf(s) ?? Infinity))) e.amounts = 'discounts.errors.overPrice'
    }
    // Discounts end by date only
    if (!d.endsAt) e.endsAt = 'validation.required'
    else if (d.startsAt && d.startsAt >= d.endsAt) e.endsAt = 'ads.errors.endsBeforeStart'
    return e
  }

  const onSubmit = async () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    // The whole object is saved (PUT): the field that doesn't fit the type goes as null
    const body: DiscountInput = {
      ...d,
      name: d.name.trim(),
      startsAt: d.startsAt ?? null,
      percent: d.type === 'percent' ? d.percent : null,
      amounts: d.type === 'amount' ? Object.fromEntries(covered.map((s) => [s, d.amounts![s]])) : null,
    }
    try {
      await save.mutateAsync(body)
      navigate('/discounts')
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields)
    }
  }

  return (
    <div className="space-y-5">
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('discounts.form.name')} hint={t('discounts.form.nameHint')} error={errors.name}>
            <Input value={d.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} aria-invalid={!!errors.name} />
          </Field>
          <Field label={t('ads.form.grades')}>
            <div className="flex flex-wrap gap-2">
              {GRADES.map((g) => (
                // The grade is set on creation and never changes
                <Chip key={g} on={d.grade === g} onClick={() => !id && set({ grade: g, subjects: null, amounts: undefined })}>
                  {t(`grades.${g}`)}
                </Chip>
              ))}
            </div>
          </Field>
        </div>
      </Panel>

      <Panel title={t('discounts.form.on')}>
        <Field label="" error={errors.subjects}>
          <div className="flex flex-wrap gap-2">
            <Chip on={d.subjects === null} onClick={() => set({ subjects: null })}>
              {t('discounts.allSubjects')}
            </Chip>
            {all.map((s) => (
              <Chip
                key={s}
                on={!!d.subjects?.includes(s)}
                onClick={() => {
                  const cur = d.subjects ?? []
                  set({ subjects: cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s] })
                }}
              >
                {t(`subjects.${s}`)}
              </Chip>
            ))}
          </div>
        </Field>
      </Panel>

      <Panel title={t('discounts.form.how')}>
        <div className="space-y-4">
          <Segmented
            value={d.type}
            options={[
              { value: 'percent', label: t('discounts.type.percent'), hint: t('discounts.type.percentHint') },
              { value: 'amount', label: t('discounts.type.amount'), hint: t('discounts.type.amountHint') },
            ]}
            onChange={(type) => set({ type })}
          />
          {d.type === 'percent' && (
            <div className="max-w-40">
              <NumberField label={t('ads.form.percent')} value={d.percent ?? undefined} error={errors.percent} onChange={(percent) => set({ percent })} />
            </div>
          )}
          {/* Every covered subject: old price struck, (the amount off, typed), and the price after */}
          <div>
            <ul className="divide-y divide-border rounded-xl border border-border px-3">
              {covered.map((s) => {
                const old = priceOf(s)
                const next = old === undefined ? undefined : discountedPrice(d, s, old)
                const over = d.type === 'amount' && old !== undefined && (d.amounts?.[s] ?? 0) > old
                return (
                  <li key={s} className="flex items-center gap-3 py-2.5 text-sm">
                    <span className="flex-1 font-medium">{t(`subjects.${s}`)}</span>
                    {old === undefined ? (
                      <span className="text-xs text-muted-foreground">{t('discounts.noPrice')}</span>
                    ) : (
                      <s className="text-muted-foreground tabular-nums">{old.toLocaleString('en-US')}</s>
                    )}
                    {d.type === 'amount' && (
                      <span className="flex items-center gap-1">
                        <span className="text-muted-foreground">−</span>
                        <Input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={old}
                          step={PRICE_STEP}
                          dir="ltr"
                          placeholder={t('discounts.form.amountPlaceholder')}
                          value={d.amounts?.[s] ?? ''}
                          onChange={(e) => set({ amounts: { ...d.amounts, [s]: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) } })}
                          aria-invalid={over}
                          className="h-8 w-28 text-end tabular-nums"
                        />
                      </span>
                    )}
                    <span className="w-24 text-end font-bold text-primary tabular-nums">{over ? '!' : next !== undefined ? next.toLocaleString('en-US') : '—'}</span>
                  </li>
                )
              })}
            </ul>
            {errors.amounts && <p className="mt-1.5 text-xs text-destructive">{t(errors.amounts)}</p>}
            {d.type === 'percent' && <p className="mt-1.5 text-xs text-muted-foreground">{t('discounts.form.roundHint')}</p>}
          </div>
        </div>
      </Panel>

      <Panel title={t('discounts.form.limit')}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('ads.form.startsAt')} hint={t('ads.form.startsAtHint')}>
              <DateTime value={d.startsAt} onChange={(startsAt) => set({ startsAt })} />
            </Field>
            <Field label={t('ads.form.endsAt')} hint={t('discounts.form.endsAtHint')} error={errors.endsAt}>
              <DateTime value={d.endsAt} onChange={(endsAt) => set({ endsAt })} />
            </Field>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input type="checkbox" checked={d.active} onChange={(e) => set({ active: e.target.checked })} className="size-4 accent-primary" />
            {t('discounts.form.active')}
          </label>
        </div>
      </Panel>

      <div className="flex items-center gap-3">
        <Button size="lg" className="px-5" onClick={onSubmit} disabled={save.isPending}>
          {save.isPending ? t('ads.form.saving') : t('ads.form.save')}
        </Button>
        <Link to="/discounts" className="text-sm text-muted-foreground hover:text-foreground">
          {t('common.cancel')}
        </Link>
        {save.isError && <p className="text-sm text-destructive">{errorText(t, save.error)}</p>}
      </div>
    </div>
  )
}
