import { Link } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { buttonVariants } from '@/components/ui/button'
import { errorText } from '@/lib/error-text'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { useDeleteDiscount, useDiscounts, useToggleDiscount } from '@/module/ads/hook'
import type { Discount, DiscountStatus } from '@/module/ads/types'
import { formatDate } from '@/module/students/format'
import { Panel, Skeleton } from '@/module/students/components/Panel'

const STATUS_STYLE: Record<DiscountStatus, string> = {
  running: 'bg-success/10 text-success',
  scheduled: 'bg-info/10 text-info',
  ended: 'bg-muted text-muted-foreground',
  off: 'bg-muted text-muted-foreground',
}

/** Discounts on subject prices. A discount ad (الإعلانات) announces one of these. */
export default function Discounts() {
  const t = useT()
  const { data, isPending, isError, refetch } = useDiscounts()
  const remove = useDeleteDiscount()
  const toggle = useToggleDiscount()
  const failed = remove.error ?? toggle.error

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6 lg:p-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('discounts.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('discounts.subtitle')}</p>
        </div>
        <Link to="/discounts/new" className={cn(buttonVariants({ size: 'lg' }), 'px-4')}>
          <IconRenderer name="plus_outlined" width={16} height={16} />
          {t('discounts.new')}
        </Link>
      </div>
      {failed && <p className="text-sm text-destructive">{errorText(t, failed)}</p>}
      <Panel>
        {isPending && <Skeleton className="h-32 w-full rounded-xl" />}
        {isError && (
          <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
            {t('errors.loadFailed')}
            <button type="button" onClick={() => refetch()} className="cursor-pointer text-primary hover:underline">
              {t('common.retry')}
            </button>
          </div>
        )}
        {data && !data.length && <p className="py-10 text-center text-sm text-muted-foreground">{t('discounts.empty')}</p>}
        <ul className="divide-y divide-border">
          {data?.map((d) => (
            <Row
              key={d.id}
              d={d}
              busy={toggle.isPending}
              onToggle={() => toggle.mutate({ id: d.id, active: !d.active })}
              onDelete={() => confirm(t('discounts.confirmDelete', { name: d.name })) && remove.mutate(d.id)}
            />
          ))}
        </ul>
      </Panel>
    </div>
  )
}

function Row({ d, busy, onToggle, onDelete }: { d: Discount; busy: boolean; onToggle: () => void; onDelete: () => void }) {
  const t = useT()
  const locale = useLocale()
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-promo text-sm font-black text-primary" dir="ltr">
        {d.type === 'percent' ? `${d.percent}%` : <IconRenderer name="tag_outlined" width={20} height={20} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{d.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {[
            t(`grades.${d.grade}`),
            d.subjects ? d.subjects.map((s) => t(`subjects.${s}`)).join('، ') : t('discounts.allSubjects'),
            t('ads.until', { date: formatDate(locale, d.endsAt) }),
          ].join(' · ')}
        </p>
      </div>
      <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-medium', STATUS_STYLE[d.status])}>{t(`discounts.state.${d.status}`)}</span>
      <button
        type="button"
        disabled={busy}
        onClick={onToggle}
        className="shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
      >
        {d.active ? t('discounts.turnOff') : t('discounts.turnOn')}
      </button>
      <Link to={`/discounts/${d.id}`} aria-label={t('discounts.edit')} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
        <IconRenderer name="edit_outlined" width={17} height={17} />
      </Link>
      <button
        type="button"
        aria-label={t('ads.delete')}
        onClick={onDelete}
        className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-destructive"
      >
        <IconRenderer name="bin_outlined" width={17} height={17} />
      </button>
    </li>
  )
}
