import { useEffect, useRef, useState } from 'react'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { formatDate, formatNumber } from '../format'
import { useSignups } from '../hook'
import { Panel, Skeleton } from './Panel'

const RANGES = [7, 30, 90] as const
const H = 240
const PAD = { top: 12, right: 12, bottom: 28, left: 40 }

/** Nice round ticks from 0 to at least `max`. */
function ticks(max: number): number[] {
  const raw = Math.max(1, max) / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  return Array.from({ length: Math.ceil(Math.max(1, max) / step) + 1 }, (_, i) => i * step)
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

/**
 * Sign-ups per day: one series over time → a line with a light area, 2px stroke,
 * recessive grid, crosshair + tooltip on hover. Time runs left to right.
 */
export function SignupsChart() {
  const t = useT()
  const locale = useLocale()
  const [days, setDays] = useState<(typeof RANGES)[number]>(30)
  const { data, isError, refetch, isFetching } = useSignups(days)
  const [boxRef, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)

  const points = data ?? []
  const total = points.reduce((a, p) => a + p.count, 0)
  const yTicks = ticks(Math.max(0, ...points.map((p) => p.count)))
  const yMax = yTicks[yTicks.length - 1]
  const innerW = Math.max(0, width - PAD.left - PAD.right)
  const innerH = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * innerW : innerW / 2)
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.count)}`).join('')
  const area = points.length ? `${line}L${x(points.length - 1)},${y(0)}L${x(0)},${y(0)}Z` : ''
  const labelEvery = Math.max(1, Math.ceil(points.length / 6))

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!points.length || !innerW) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left - PAD.left) / innerW
    setHover(Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1)))))
  }

  const range = (
    <div className="flex rounded-lg bg-muted p-0.5 text-sm" role="tablist">
      {RANGES.map((r) => (
        <button
          key={r}
          type="button"
          role="tab"
          aria-selected={r === days}
          onClick={() => setDays(r)}
          className={cn('cursor-pointer rounded-md px-3 py-1 transition-colors', r === days ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground hover:text-foreground')}
        >
          {t('students.signups.days', { n: r })}
        </button>
      ))}
    </div>
  )

  const hovered = hover !== null ? points[hover] : null

  return (
    <Panel title={t('students.signups.title')} action={range}>
      <p className="-mt-2 mb-3 text-sm text-muted-foreground">
        {data ? t('students.signups.total', { count: total, n: days }) : <span className="invisible">.</span>}
      </p>
      <div ref={boxRef} className={cn('relative transition-opacity', isFetching && data && 'opacity-60')} dir="ltr" style={{ height: H }}>
        {isError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
            {t('errors.loadFailed')}
            <button type="button" onClick={() => refetch()} className="cursor-pointer text-primary hover:underline">
              {t('common.retry')}
            </button>
          </div>
        ) : !data || !width ? (
          <Skeleton className="h-full w-full" />
        ) : (
          <>
            <svg width={width} height={H} onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={t('students.signups.title')}>
              {yTicks.map((v) => (
                <g key={v}>
                  <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray={v ? '3 4' : undefined} />
                  <text x={PAD.left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                    {formatNumber(locale, v)}
                  </text>
                </g>
              ))}
              {points.map((p, i) =>
                (i % labelEvery === 0 && points.length - 1 - i >= labelEvery / 2) || i === points.length - 1 ? (
                  <text key={p.date} x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} className="fill-muted-foreground text-[11px]">
                    {formatDate(locale, p.date, { day: 'numeric', month: 'short' })}
                  </text>
                ) : null,
              )}
              <path d={area} className="fill-primary/10" />
              <path d={line} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {hovered && hover !== null && (
                <g>
                  <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} className="stroke-muted-foreground/50" />
                  <circle cx={x(hover)} cy={y(hovered.count)} r={4.5} className="fill-primary stroke-card" strokeWidth={2} />
                </g>
              )}
            </svg>
            {hovered && hover !== null && (
              <div
                className="pointer-events-none absolute top-0 rounded-lg bg-popover px-3 py-2 text-sm shadow-md ring-1 ring-border"
                style={{ left: Math.min(Math.max(x(hover) - 70, 0), width - 140), width: 140 }}
                dir="rtl"
              >
                <p className="text-xs text-muted-foreground">{formatDate(locale, hovered.date, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                <p className="font-bold tabular-nums">{t('students.signups.tooltip', { count: hovered.count })}</p>
              </div>
            )}
          </>
        )}
      </div>
    </Panel>
  )
}
