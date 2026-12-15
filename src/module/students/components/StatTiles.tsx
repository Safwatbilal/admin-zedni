import { useLocale, useT } from '@/lib/i18n'
import { formatNumber } from '../format'
import type { StudentStats } from '../types'
import { Skeleton } from './Panel'

const TILES: { key: keyof Omit<StudentStats, 'byGrade'>; label: string }[] = [
  { key: 'total', label: 'students.stats.total' },
  { key: 'newToday', label: 'students.stats.newToday' },
  { key: 'new7d', label: 'students.stats.new7d' },
  { key: 'new30d', label: 'students.stats.new30d' },
  { key: 'active7d', label: 'students.stats.active7d' },
]

/** Headline numbers: a row of stat tiles, no chart. */
export function StatTiles({ stats }: { stats?: StudentStats }) {
  const t = useT()
  const locale = useLocale()
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {TILES.map((tile) => (
        <div key={tile.key} className="rounded-2xl bg-card p-4 shadow-sheet-card">
          <p className="text-sm text-muted-foreground">{t(tile.label)}</p>
          {stats ? (
            <p className="mt-2 text-3xl font-bold tabular-nums">{formatNumber(locale, stats[tile.key])}</p>
          ) : (
            <Skeleton className="mt-3 h-8 w-20" />
          )}
          {stats && tile.key === 'active7d' && stats.total > 0 && (
            <p className="mt-1 text-xs text-muted-foreground">{t('students.stats.ofTotal', { percent: Math.round((stats.active7d / stats.total) * 100) })}</p>
          )}
        </div>
      ))}
    </div>
  )
}
