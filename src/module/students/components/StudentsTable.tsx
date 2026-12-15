import { useEffect, useState } from 'react'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { Input } from '@/components/ui/input'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { PAGE_SIZE } from '../api'
import { formatDate, formatPhone } from '../format'
import { useStudents } from '../hook'
import { GRADES, type Grade } from '../types'
import { Panel, Skeleton } from './Panel'

/** All students, newest first: search by name or phone, filter by grade, 20 per page. */
export function StudentsTable() {
  const t = useT()
  const locale = useLocale()
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState<Grade | ''>('')
  const [page, setPage] = useState(1)

  // Debounced search; a new query starts from page 1.
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(input)
      setPage(1)
    }, 350)
    return () => clearTimeout(id)
  }, [input])

  const { data, isPending, isError, isFetching, refetch } = useStudents({ search, grade, page })
  const pages = data ? Math.max(1, Math.ceil(data.count / PAGE_SIZE)) : 1

  const filters = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <IconRenderer name="search_outlined" width={16} height={16} className="pointer-events-none absolute inset-y-0 start-2.5 my-auto text-muted-foreground" />
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('students.table.search')} className="h-9 w-64 ps-8" />
      </div>
      <select
        value={grade}
        onChange={(e) => {
          setGrade(e.target.value as Grade | '')
          setPage(1)
        }}
        className="h-9 cursor-pointer rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-primary"
        aria-label={t('students.table.grade')}
      >
        <option value="">{t('students.table.allGrades')}</option>
        {GRADES.map((g) => (
          <option key={g} value={g}>
            {t(`grades.${g}`)}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <Panel title={t('students.table.title')} action={filters}>
      <div className={cn('overflow-x-auto transition-opacity', isFetching && !isPending && 'opacity-60')}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-start text-muted-foreground">
              {['name', 'phone', 'grade', 'joined', 'lastActive'].map((col) => (
                <th key={col} className="px-3 pb-2.5 text-start font-medium whitespace-nowrap">
                  {t(`students.table.${col}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isPending &&
              Array.from({ length: 6 }, (_, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  {Array.from({ length: 5 }, (_, j) => (
                    <td key={j} className="px-3 py-3">
                      <Skeleton className="h-4 w-24" />
                    </td>
                  ))}
                </tr>
              ))}
            {data?.results.map((s) => (
              <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                <td className="px-3 py-3 font-medium">{s.fullName}</td>
                <td className="px-3 py-3 whitespace-nowrap tabular-nums" dir="ltr" style={{ textAlign: 'right' }}>
                  {formatPhone(s.phone)}
                </td>
                <td className="px-3 py-3 whitespace-nowrap">{t(`grades.${s.grade}`)}</td>
                <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{formatDate(locale, s.createdAt)}</td>
                <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{s.lastActiveAt ? formatDate(locale, s.lastActiveAt) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {isError && (
          <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
            {t('errors.loadFailed')}
            <button type="button" onClick={() => refetch()} className="cursor-pointer text-primary hover:underline">
              {t('common.retry')}
            </button>
          </div>
        )}
        {data && !data.results.length && <p className="py-10 text-center text-sm text-muted-foreground">{t('students.table.empty')}</p>}
      </div>

      {data && data.count > 0 && (
        <footer className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>{t('students.table.count', { count: data.count })}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border hover:bg-muted disabled:cursor-default disabled:opacity-40"
              aria-label={t('common.prev')}
            >
              <IconRenderer name="arrow_right_outlined" width={16} height={16} />
            </button>
            <span className="tabular-nums">{t('students.table.page', { page, pages })}</span>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-border hover:bg-muted disabled:cursor-default disabled:opacity-40"
              aria-label={t('common.next')}
            >
              <IconRenderer name="arrow_left_outlined" width={16} height={16} />
            </button>
          </div>
        </footer>
      )}
    </Panel>
  )
}
