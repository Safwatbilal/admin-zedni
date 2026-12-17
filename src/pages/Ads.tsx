import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { buttonVariants } from '@/components/ui/button'
import { errorText } from '@/lib/error-text'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { AD_ICON } from '@/module/ads/components/AdPreview'
import { useAdsList, useDeleteAd, useReorderAds, useTogglePublished } from '@/module/ads/hook'
import type { Ad } from '@/module/ads/types'
import { formatDate } from '@/module/students/format'
import { Panel, Skeleton } from '@/module/students/components/Panel'

type Status = 'live' | 'draft' | 'scheduled' | 'ended'

function statusOf(ad: Ad, now: number): Status {
  if (!ad.published) return 'draft'
  if (ad.endsAt && Date.parse(ad.endsAt) < now) return 'ended'
  if (ad.startsAt && Date.parse(ad.startsAt) > now) return 'scheduled'
  return 'live'
}

const STATUS_STYLE: Record<Status, string> = {
  live: 'bg-success/10 text-success',
  scheduled: 'bg-info/10 text-info',
  draft: 'bg-muted text-muted-foreground',
  ended: 'bg-muted text-muted-foreground',
}

/** The home-screen ads, in carousel order: move, publish/hide, edit, delete. */
export default function Ads() {
  const t = useT()
  const locale = useLocale()
  const { data: ads, isPending, isError, refetch } = useAdsList()
  const reorder = useReorderAds()
  const toggle = useTogglePublished()
  const remove = useDeleteAd()
  const [now] = useState(() => Date.now())
  const failed = reorder.error ?? toggle.error ?? remove.error

  const move = (i: number, by: -1 | 1) => {
    if (!ads) return
    const ids = ads.map((a) => a.id)
    ;[ids[i], ids[i + by]] = [ids[i + by], ids[i]]
    reorder.mutate(ids)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-6 lg:p-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('ads.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('ads.subtitle')}</p>
        </div>
        <Link to="/ads/new" className={cn(buttonVariants({ size: 'lg' }), 'px-4')}>
          <IconRenderer name="plus_outlined" width={16} height={16} />
          {t('ads.new')}
        </Link>
      </div>

      {failed && <p className="text-sm text-destructive">{errorText(t, failed)}</p>}

      <Panel>
        {isPending && (
          <div className="space-y-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        )}
        {isError && (
          <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
            {t('errors.loadFailed')}
            <button type="button" onClick={() => refetch()} className="cursor-pointer text-primary hover:underline">
              {t('common.retry')}
            </button>
          </div>
        )}
        {ads && !ads.length && <p className="py-10 text-center text-sm text-muted-foreground">{t('ads.empty')}</p>}

        <ul className="divide-y divide-border">
          {ads?.map((ad, i) => {
            const status = statusOf(ad, now)
            return (
              <li key={ad.id} className="flex items-center gap-3 py-3">
                <div className="flex flex-col">
                  <IconButton label={t('ads.moveUp')} disabled={i === 0 || reorder.isPending} onClick={() => move(i, -1)} icon="arrow_up_outlined" />
                  <IconButton label={t('ads.moveDown')} disabled={i === ads.length - 1 || reorder.isPending} onClick={() => move(i, 1)} icon="arrow_down_outlined" />
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-promo text-primary">
                  <IconRenderer name={ad.design === 'html' ? 'code_outlined' : AD_ICON[ad.kind]} width={20} height={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{ad.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {[
                      ad.design === 'html' ? t('ads.design.html') : t(`ads.kind.${ad.kind}`),
                      ad.grades?.length ? ad.grades.map((g) => t(`grades.${g}`)).join('، ') : t('ads.allGrades'),
                      ad.startsAt && t('ads.from', { date: formatDate(locale, ad.startsAt) }),
                      ad.endsAt && t('ads.until', { date: formatDate(locale, ad.endsAt) }),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-xs font-medium', STATUS_STYLE[status])}>{t(`ads.status.${status}`)}</span>
                <button
                  type="button"
                  disabled={toggle.isPending}
                  onClick={() => toggle.mutate({ id: ad.id, published: !ad.published })}
                  className="shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                >
                  {ad.published ? t('ads.hide') : t('ads.publish')}
                </button>
                <Link to={`/ads/${ad.id}`} aria-label={t('ads.edit')} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground">
                  <IconRenderer name="edit_outlined" width={17} height={17} />
                </Link>
                <IconButton
                  label={t('ads.delete')}
                  icon="bin_outlined"
                  disabled={remove.isPending}
                  className="hover:text-destructive"
                  onClick={() => {
                    if (confirm(t('ads.confirmDelete', { title: ad.title }))) remove.mutate(ad.id)
                  }}
                />
              </li>
            )
          })}
        </ul>
      </Panel>
    </div>
  )
}

function IconButton({
  label,
  icon,
  onClick,
  disabled,
  className,
}: {
  label: string
  icon: 'arrow_up_outlined' | 'arrow_down_outlined' | 'bin_outlined'
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent',
        className,
      )}
    >
      <IconRenderer name={icon} width={icon === 'bin_outlined' ? 17 : 15} height={icon === 'bin_outlined' ? 17 : 15} />
    </button>
  )
}
