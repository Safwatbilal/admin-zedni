import { IconRenderer } from '@/assets/icons/iconRenderer'
import type { iconName } from '@/assets/icons/iconRenderer/types'
import { useT } from '@/lib/i18n'
import { HtmlAd } from '../html/HtmlAd'
import type { AdInput, AdKind } from '../types'

// What a student sees on the home screen. A discount ad's percent comes from its discount (the student app reads it
// from GET /subjects/), never from the ad. The `card` design is a copy of AdCard in zedni-student
// (src/module/home/components/Banners.tsx): change both together.

export const AD_ICON: Record<AdKind, iconName> = {
  discount: 'tag_outlined',
  offer: 'gift_outlined',
  new: 'star_outlined',
  event: 'calendar_outlined',
  news: 'announcement_outlined',
}

const CARD = 'relative flex h-[150px] w-full overflow-hidden rounded-3xl bg-promo ring-1 ring-promo-edge text-start'
/** The html design brings its own look: only the shape of a carousel slot. */
export const HTML_SLOT = 'relative block w-full overflow-hidden rounded-3xl text-start'

const DAY = 86_400_000
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-SY-u-nu-latn', o)
const dateFmt = fmt({ day: 'numeric', month: 'long' })
const weekdayFmt = fmt({ weekday: 'long' })
const dayFmt = fmt({ day: 'numeric' })
const monthFmt = fmt({ month: 'long' })
const timeFmt = fmt({ hour: 'numeric', minute: '2-digit' })

/** Phone-width frame (the student app's home width) with the ad in it. */
export function AdPreview({ ad, css, percent }: { ad: AdInput; css: string; percent?: number | null }) {
  return (
    <div dir="rtl" className="w-[360px] max-w-full rounded-[2rem] bg-background p-4 ring-1 ring-border">
      {ad.design === 'html' ? (
        <HtmlAd html={ad.html ?? ''} css={css} className={HTML_SLOT} />
      ) : (
        <div className={CARD}>
          <AdCard ad={ad} percent={percent} />
        </div>
      )}
    </div>
  )
}

function AdCard({ ad, percent }: { ad: AdInput; percent?: number | null }) {
  const t = useT()
  // Anything with an end shows the time left (a discount ad: its discount's end)
  const meta = ad.kind !== 'event' && ad.endsAt ? endsLabel(ad.endsAt, t) : null

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col p-4 pe-3">
        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[11px] font-black text-primary">
            <IconRenderer name={AD_ICON[ad.kind]} width={13} height={13} />
            {t(`ads.kind.${ad.kind}`)}
          </span>
          {meta && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-ink-2">
              <IconRenderer name="clock_outlined" width={12} height={12} />
              {meta}
            </span>
          )}
        </div>
        <h3 className="mt-2 line-clamp-1 text-[17px] leading-tight font-black text-ink">{ad.title || t('ads.form.titlePlaceholder')}</h3>
        {ad.text && <p className="mt-1 line-clamp-1 text-xs text-ink-2">{ad.text}</p>}

        <div className="mt-auto flex items-center gap-2.5">
          {ad.target.type !== 'none' && (
            <span className="flex items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-black text-primary-foreground">
              {ad.cta || t('ads.card.details')}
              <IconRenderer name="arrow_left_outlined" width={13} height={13} />
            </span>
          )}
        </div>
      </div>

      <div className="relative grid w-[30%] shrink-0 place-items-center border-s-2 border-dashed border-promo-edge">
        <span aria-hidden className="absolute -top-3 -start-3 size-6 rounded-full bg-background" />
        <span aria-hidden className="absolute -bottom-3 -start-3 size-6 rounded-full bg-background" />
        <Stub ad={ad} percent={percent} />
      </div>
    </>
  )
}

function Stub({ ad, percent }: { ad: AdInput; percent?: number | null }) {
  const t = useT()
  if (ad.kind === 'discount' && percent)
    return (
      <span className="flex flex-col items-center text-primary">
        <span dir="ltr" className="text-[34px] leading-none font-black">
          {percent}%
        </span>
        <span className="mt-1 text-xs font-black">{t('ads.card.off')}</span>
      </span>
    )
  if (ad.kind === 'event' && ad.eventAt) {
    const at = new Date(ad.eventAt)
    return (
      <span className="flex flex-col items-center text-center">
        <span className="text-[11px] font-bold text-ink-2">{weekdayFmt.format(at)}</span>
        <span className="text-[34px] leading-none font-black text-primary">{dayFmt.format(at)}</span>
        <span className="text-xs font-black text-ink">{monthFmt.format(at)}</span>
        <span className="mt-1 text-[11px] font-bold text-ink-2">{timeFmt.format(at)}</span>
      </span>
    )
  }
  return (
    <span className="grid size-16 -rotate-6 place-items-center rounded-2xl bg-surface text-primary shadow-sheet-card">
      <IconRenderer name={AD_ICON[ad.kind]} width={34} height={34} />
    </span>
  )
}

function endsLabel(at: string, t: ReturnType<typeof useT>) {
  const days = Math.ceil((Date.parse(at) - Date.now()) / DAY)
  if (days <= 1) return t('ads.card.endsToday')
  if (days === 2) return t('ads.card.endsTwo')
  if (days <= 10) return t('ads.card.endsDays', { n: days })
  return t('ads.card.endsOn', { date: dateFmt.format(new Date(at)) })
}
