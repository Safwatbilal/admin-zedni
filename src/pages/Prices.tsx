import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { errorText } from '@/lib/error-text'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { usePrices, useSavePrices } from '@/module/ads/hook'
import { onStep } from '@/module/ads/pricing'
import { GRADE_SUBJECTS, PRICE_STEP, type GradePrices, type SubjectId } from '@/module/ads/types'
import { Panel, Skeleton } from '@/module/students/components/Panel'
import { GRADES, type Grade } from '@/module/students/types'

/** Price of each subject, per grade. There is no bundle: a student buys subjects one by one. */
export default function Prices() {
  const t = useT()
  const [grade, setGrade] = useState<Grade>('ninth')
  const { data, isPending, isError, refetch } = usePrices(grade)

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">{t('prices.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('prices.subtitle')}</p>
      </div>
      <div className="flex gap-2">
        {GRADES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGrade(g)}
            className={cn(
              'cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors',
              g === grade ? 'border-primary bg-primary/10 font-medium text-primary' : 'border-border text-muted-foreground hover:bg-muted',
            )}
          >
            {t(`grades.${g}`)}
          </button>
        ))}
      </div>
      {isPending && <Skeleton className="h-96 w-full rounded-2xl" />}
      {isError && (
        <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
          {t('errors.loadFailed')}
          <button type="button" onClick={() => refetch()} className="cursor-pointer text-primary hover:underline">
            {t('common.retry')}
          </button>
        </div>
      )}
      {data && <PriceForm key={grade + JSON.stringify(data)} grade={grade} saved={data} />}
    </div>
  )
}

function PriceForm({ grade, saved }: { grade: Grade; saved: GradePrices }) {
  const t = useT()
  const save = useSavePrices()
  const savedOf = (id: SubjectId) => saved.subjects.find((s) => s.subject === id)?.price
  const [prices, setPrices] = useState<Partial<Record<SubjectId, number>>>(() => Object.fromEntries(GRADE_SUBJECTS[grade].map((id) => [id, savedOf(id)])))
  const subjects = GRADE_SUBJECTS[grade]
  const missing = subjects.some((id) => !prices[id])
  // Prices are whole multiples of 50 (the backend refuses others with validation.priceStep)
  const offStep = subjects.filter((id) => prices[id] && !onStep(prices[id]!))

  return (
    <Panel>
      <ul className="divide-y divide-border">
        {subjects.map((id) => (
          <li key={id} className="flex items-center gap-3 py-2.5">
            <span className="flex-1 text-sm font-medium">{t(`subjects.${id}`)}</span>
            <PriceInput value={prices[id]} invalid={offStep.includes(id)} onChange={(v) => setPrices((p) => ({ ...p, [id]: v }))} />
          </li>
        ))}
      </ul>
      <div className="mt-5 flex items-center gap-3">
        <Button
          size="lg"
          className="px-5"
          disabled={missing || offStep.length > 0 || save.isPending}
          onClick={() => save.mutate({ grade, subjects: subjects.map((id) => ({ subject: id, price: prices[id]! })), bundle: null })}
        >
          {save.isPending ? t('ads.form.saving') : t('ads.form.save')}
        </Button>
        {offStep.length > 0 ? (
          <p className="text-xs text-destructive">{t('validation.priceStep')}</p>
        ) : (
          missing && <p className="text-xs text-muted-foreground">{t('prices.missing')}</p>
        )}
        {save.isError && <p className="text-sm text-destructive">{errorText(t, save.error)}</p>}
        {save.isSuccess && <p className="text-sm text-success">{t('prices.saved')}</p>}
      </div>
    </Panel>
  )
}

function PriceInput({ value, invalid, onChange }: { value?: number; invalid?: boolean; onChange: (v?: number) => void }) {
  const t = useT()
  return (
    <span className="flex items-center gap-2">
      <Input
        type="number"
        inputMode="numeric"
        min={0}
        step={PRICE_STEP}
        dir="ltr"
        aria-invalid={invalid}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        className="h-9 w-36 text-end tabular-nums"
      />
      <span className="w-8 text-xs text-muted-foreground">{t('ads.card.currency')}</span>
    </span>
  )
}
