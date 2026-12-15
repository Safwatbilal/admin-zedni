import { useLocale, useT } from '@/lib/i18n'
import { formatNumber } from '../format'
import { GRADES, type StudentStats } from '../types'
import { Panel, Skeleton } from './Panel'

/**
 * Students per grade. Magnitude across 3 named categories: horizontal bars in one hue,
 * each labelled with its name, count and share (no legend needed).
 */
export function GradeBars({ stats }: { stats?: StudentStats }) {
  const t = useT()
  const locale = useLocale()
  const counts = GRADES.map((grade) => ({ grade, count: stats?.byGrade.find((g) => g.grade === grade)?.count ?? 0 }))
  const sum = counts.reduce((a, c) => a + c.count, 0)
  const max = Math.max(1, ...counts.map((c) => c.count))

  return (
    <Panel title={t('students.byGrade.title')}>
      <ul className="space-y-4">
        {counts.map(({ grade, count }) => (
          <li key={grade} title={`${t(`grades.${grade}`)}: ${formatNumber(locale, count)}`}>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
              <span>{t(`grades.${grade}`)}</span>
              {stats ? (
                <span className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-bold">{formatNumber(locale, count)}</span>
                  <span className="text-muted-foreground">{sum ? Math.round((count / sum) * 100) : 0}%</span>
                </span>
              ) : (
                <Skeleton className="h-4 w-14" />
              )}
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: stats ? `${(count / max) * 100}%` : 0 }} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
