import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { errorText } from '@/lib/error-text'
import { useLocale, useT } from '@/lib/i18n'
import { useExamDates, useSaveExamDate } from '@/module/ads/hook'
import { fromLocalInput, toLocalInput } from '@/module/ads/time'
import type { ExamDate } from '@/module/ads/types'
import { formatDate } from '@/module/students/format'
import { Panel, Skeleton } from '@/module/students/components/Panel'
import { GRADES, type Grade } from '@/module/students/types'

/** The date the home-screen countdown counts to, per grade. */
export default function ExamDates() {
  const t = useT()
  const { data, isPending, isError, refetch } = useExamDates()

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold">{t('examDates.title')}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('examDates.subtitle')}</p>
      </div>
      {isError && (
        <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
          {t('errors.loadFailed')}
          <button type="button" onClick={() => refetch()} className="cursor-pointer text-primary hover:underline">
            {t('common.retry')}
          </button>
        </div>
      )}
      {GRADES.map((grade) =>
        isPending ? (
          <Skeleton key={grade} className="h-40 w-full rounded-2xl" />
        ) : data ? (
          <GradeDate key={`${grade}-${data.find((d) => d.grade === grade)?.at}`} grade={grade} saved={data.find((d) => d.grade === grade)} />
        ) : null,
      )}
    </div>
  )
}

function GradeDate({ grade, saved }: { grade: Grade; saved?: ExamDate }) {
  const t = useT()
  const locale = useLocale()
  const save = useSaveExamDate()
  const [at, setAt] = useState(toLocalInput(saved?.at))
  const [approximate, setApproximate] = useState(saved?.approximate ?? true)
  const changed = at !== toLocalInput(saved?.at) || approximate !== (saved?.approximate ?? true)

  return (
    <Panel title={t(`grades.${grade}`)}>
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <p className="text-sm font-medium">{t('examDates.at')}</p>
          <Input type="datetime-local" dir="ltr" value={at} onChange={(e) => setAt(e.target.value)} className="h-9 w-60" />
        </div>
        <label className="flex h-9 cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" checked={approximate} onChange={(e) => setApproximate(e.target.checked)} className="size-4 accent-primary" />
          {t('examDates.approximate')}
        </label>
        <Button size="lg" className="ms-auto px-5" disabled={!at || !changed || save.isPending} onClick={() => save.mutate({ grade, at: fromLocalInput(at)!, approximate })}>
          {save.isPending ? t('ads.form.saving') : t('ads.form.save')}
        </Button>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {save.isError
          ? errorText(t, save.error)
          : saved
            ? t('examDates.current', {
                date: formatDate(locale, saved.at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Damascus' }),
              })
            : t('examDates.notSet')}
      </p>
    </Panel>
  )
}
