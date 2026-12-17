import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { Input } from '@/components/ui/input'
import { errorText } from '@/lib/error-text'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { CODES_PAGE_SIZE } from '@/module/ads/api'
import { useCancelCode, useCodes } from '@/module/ads/hook'
import type { Code, CodeStatus } from '@/module/ads/types'
import { Panel, Skeleton } from '@/module/students/components/Panel'
import { formatDate, formatPhone } from '@/module/students/format'

const STATUSES: CodeStatus[] = ['pending', 'activated', 'cancelled']

const STATUS_STYLE: Record<CodeStatus, string> = {
  pending: 'bg-warning/15 text-warning',
  activated: 'bg-success/15 text-success',
  cancelled: 'bg-muted text-muted-foreground',
}

/** Every code sold, newest first: search by code or phone, filter by status, cancel one not used yet. */
export default function Codes() {
  const t = useT()
  const locale = useLocale()
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CodeStatus | ''>('')
  const [page, setPage] = useState(1)
  const cancel = useCancelCode()

  // Debounced search; a new query starts from page 1
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(input)
      setPage(1)
    }, 350)
    return () => clearTimeout(id)
  }, [input])

  const { data, isPending, isError, isFetching, refetch } = useCodes({ search, status, page })
  const pages = data ? Math.max(1, Math.ceil(data.count / CODES_PAGE_SIZE)) : 1

  const what = (c: Code) => (c.bundle ? t('codes.allSubjects') : c.lines.map((l) => (l.subject ? t(`subjects.${l.subject}`) : t('codes.allSubjects'))).join('، '))

  const filters = (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <IconRenderer name="search_outlined" width={16} height={16} className="pointer-events-none absolute inset-y-0 start-2.5 my-auto text-muted-foreground" />
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('codes.search')} className="h-9 w-64 ps-8" />
      </div>
      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value as CodeStatus | '')
          setPage(1)
        }}
        className="h-9 cursor-pointer rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-primary"
        aria-label={t('codes.col.status')}
      >
        <option value="">{t('codes.allStatuses')}</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {t(`codes.status.${s}`)}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t('codes.title')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('codes.subtitle')}</p>
        </div>
        <Link to="/codes/new" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-sm font-medium text-white hover:bg-primary/80">
          <IconRenderer name="plus_outlined" width={16} height={16} />
          {t('codes.new')}
        </Link>
      </div>

      <Panel title={t('codes.list')} action={filters}>
        {cancel.isError && <p className="mb-3 text-sm text-destructive">{errorText(t, cancel.error)}</p>}
        <div className={cn('overflow-x-auto transition-opacity', isFetching && !isPending && 'opacity-60')}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                {['code', 'phone', 'what', 'price', 'status', 'createdAt', ''].map((col) => (
                  <th key={col} className="px-3 pb-2.5 text-start font-medium whitespace-nowrap">
                    {col && t(`codes.col.${col}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isPending &&
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    {Array.from({ length: 7 }, (_, j) => (
                      <td key={j} className="px-3 py-3">
                        <Skeleton className="h-4 w-20" />
                      </td>
                    ))}
                  </tr>
                ))}
              {data?.results.map((c) => (
                <tr key={c.id} className="border-b border-border align-top last:border-0 hover:bg-muted/50">
                  <td className="px-3 py-3 font-mono font-medium whitespace-nowrap" dir="ltr" style={{ textAlign: 'right' }}>
                    {c.code}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums" dir="ltr" style={{ textAlign: 'right' }}>
                    {formatPhone(c.phone)}
                  </td>
                  <td className="px-3 py-3">
                    <span className="block">{what(c)}</span>
                    <span className="text-xs text-muted-foreground">{t(`grades.${c.grade}`)}</span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                    {t('codes.syp', { n: c.price })}
                    {c.price !== c.listPrice && <s className="ms-1.5 text-xs text-muted-foreground">{t('codes.syp', { n: c.listPrice })}</s>}
                  </td>
                  <td className="px-3 py-3">
                    <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap', STATUS_STYLE[c.status])}>{t(`codes.status.${c.status}`)}</span>
                    {c.status === 'activated' && c.student && <span className="mt-1.5 block text-xs text-muted-foreground">{c.student.fullName}</span>}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">
                    {formatDate(locale, c.createdAt)}
                    {c.createdBy && <span className="block text-xs">{c.createdBy}</span>}
                  </td>
                  <td className="px-3 py-3 text-end">
                    {c.status === 'pending' && (
                      <button
                        type="button"
                        disabled={cancel.isPending}
                        onClick={() => {
                          if (confirm(t('codes.confirmCancel', { code: c.code }))) cancel.mutate(c.id)
                        }}
                        className="cursor-pointer rounded-lg px-2 py-1 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50"
                      >
                        {t('codes.cancel')}
                      </button>
                    )}
                  </td>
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
          {data && !data.results.length && <p className="py-10 text-center text-sm text-muted-foreground">{t('codes.empty')}</p>}
        </div>

        {data && data.count > 0 && (
          <footer className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>{t('codes.count', { count: data.count })}</span>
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
    </div>
  )
}
