import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiError } from '@/lib/api'
import { errorText } from '@/lib/error-text'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Chip, Field } from '@/module/ads/components/FormParts'
import { useCreateCode, useQuote } from '@/module/ads/hook'
import { GRADE_SUBJECTS, type Code, type CodeRequest, type Quote, type SubjectId } from '@/module/ads/types'
import { Panel } from '@/module/students/components/Panel'
import { formatNumber, formatPhone } from '@/module/students/format'
import { GRADES, type Grade } from '@/module/students/types'

/** "0912 345 678" → "+963912345678"; null when it isn't a Syrian mobile number. */
function toE164(input: string) {
  const digits = input.replace(/[\s-]/g, '').replace(/^\+?963/, '0')
  return /^09\d{8}$/.test(digits) ? `+963${digits.slice(1)}` : null
}

/** /codes/new: sell subjects to a phone number. The price is the backend's (discounts included); the code it
 * returns is sent to the student, who types it in the app. Only that number can activate it. */
export default function CodeNew() {
  const t = useT()
  const [sold, setSold] = useState<Code | null>(null)
  // A new form after each sale, so nothing from the last one lingers
  const [round, setRound] = useState(0)

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-6 lg:p-8">
      <div className="flex items-center gap-3">
        <Link to="/codes" aria-label={t('common.back')} className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted">
          <IconRenderer name="arrow_right_outlined" width={18} height={18} />
        </Link>
        <h1 className="text-2xl font-bold">{t('codes.new')}</h1>
      </div>
      {sold ? (
        <Sold
          code={sold}
          onAnother={() => {
            setSold(null)
            setRound((r) => r + 1)
          }}
        />
      ) : (
        <SellForm key={round} onSold={setSold} />
      )}
    </div>
  )
}

function SellForm({ onSold }: { onSold: (code: Code) => void }) {
  const t = useT()
  const create = useCreateCode()
  const [phone, setPhone] = useState('')
  const [grade, setGrade] = useState<Grade>('ninth')
  const [subjects, setSubjects] = useState<SubjectId[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const all = GRADE_SUBJECTS[grade]
  const e164 = toE164(phone)

  // Ask for the price once the sale is complete; typing in the phone waits a moment
  const [body, setBody] = useState<CodeRequest | null>(null)
  useEffect(() => {
    const id = setTimeout(() => setBody(e164 && subjects.length ? { phone: e164, grade, bundle: false, subjects } : null), 300)
    return () => clearTimeout(id)
  }, [e164, grade, subjects])
  const quote = useQuote(body)

  const toggle = (s: SubjectId) => setSubjects((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...all.filter((x) => x === s || list.includes(x))]))

  const onSell = async () => {
    const e: Record<string, string> = {}
    if (!e164) e.phone = 'codes.errors.phone'
    if (!subjects.length) e.subjects = 'codes.errors.subjects'
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      onSold(await create.mutateAsync({ phone: e164!, grade, bundle: false, subjects }))
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields)
    }
  }

  return (
    <>
      <Panel>
        <div className="space-y-4">
          <Field label={t('codes.form.phone')} hint={t('codes.form.phoneHint')} error={errors.phone}>
            <Input dir="ltr" inputMode="tel" value={phone} placeholder="09xx xxx xxx" onChange={(e) => setPhone(e.target.value)} aria-invalid={!!errors.phone} className="w-56 text-end tabular-nums" />
          </Field>
          <Field label={t('codes.form.grade')}>
            <div className="flex flex-wrap gap-2">
              {GRADES.map((g) => (
                <Chip
                  key={g}
                  on={g === grade}
                  onClick={() => {
                    setGrade(g)
                    setSubjects([])
                  }}
                >
                  {t(`grades.${g}`)}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label={t('codes.form.subjects')} error={errors.subjects}>
            <div className="flex flex-wrap gap-2">
              {all.map((s) => (
                <Chip key={s} on={subjects.includes(s)} onClick={() => toggle(s)}>
                  {t(`subjects.${s}`)}
                </Chip>
              ))}
              <button type="button" onClick={() => setSubjects(subjects.length === all.length ? [] : all)} className="cursor-pointer px-2 text-sm text-primary hover:underline">
                {subjects.length === all.length ? t('codes.form.none') : t('codes.form.all')}
              </button>
            </div>
          </Field>
        </div>
      </Panel>

      <Panel title={t('codes.form.price')}>
        {!body ? (
          <p className="text-sm text-muted-foreground">{t('codes.form.priceHint')}</p>
        ) : quote.isError ? (
          <p className="text-sm text-destructive">{errorText(t, quote.error)}</p>
        ) : quote.data ? (
          <QuoteLines quote={quote.data} dim={quote.isFetching} />
        ) : (
          <p className="text-sm text-muted-foreground">{t('codes.form.pricing')}</p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button size="lg" className="px-5" onClick={onSell} disabled={create.isPending || quote.isError}>
            {create.isPending ? t('codes.form.selling') : quote.data && body ? t('codes.form.sellFor', { price: quote.data.price }) : t('codes.form.sell')}
          </Button>
          {create.isError && <p className="text-sm text-destructive">{errorText(t, create.error)}</p>}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{t('codes.form.sellHint')}</p>
      </Panel>
    </>
  )
}

/** The sale line by line: subject, list price (struck when a discount applies) and what's charged. */
function QuoteLines({ quote, dim }: { quote: Quote; dim?: boolean }) {
  const t = useT()
  const locale = useLocale()
  const n = (v: number) => formatNumber(locale, v)
  return (
    <div className={cn('transition-opacity', dim && 'opacity-60')}>
      <ul className="divide-y divide-border">
        {quote.lines.map((l, i) => (
          <li key={l.subject ?? i} className="flex items-center gap-3 py-2.5 text-sm">
            <span className="flex-1 font-medium">{l.subject ? t(`subjects.${l.subject}`) : t('codes.allSubjects')}</span>
            {l.discount && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{l.discount.name}</span>}
            {l.price !== l.listPrice && <s className="text-xs text-muted-foreground tabular-nums">{n(l.listPrice)}</s>}
            <span className="w-24 text-end tabular-nums">{t('codes.syp', { n: n(l.price) })}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center gap-3 border-t border-border pt-3 text-sm font-bold">
        <span className="flex-1">{t('codes.total')}</span>
        {quote.price !== quote.listPrice && <s className="text-xs font-normal text-muted-foreground tabular-nums">{n(quote.listPrice)}</s>}
        <span className="w-24 text-end tabular-nums">{t('codes.syp', { n: n(quote.price) })}</span>
      </div>
    </div>
  )
}

/** After the sale: the code, big, with copy and WhatsApp. */
function Sold({ code, onAnother }: { code: Code; onAnother: () => void }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const message = useMemo(() => t('codes.sold.message', { code: code.code }), [t, code.code])
  const whatsapp = `https://wa.me/${code.phone.replace(/^\+/, '')}?text=${encodeURIComponent(message)}`

  const copy = async () => {
    await navigator.clipboard.writeText(code.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <Panel>
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-success/10 text-success">
            <IconRenderer name="success_filled" width={26} height={26} />
          </span>
          <div>
            <p className="text-lg font-bold">{t('codes.sold.title')}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t('codes.sold.for')}{' '}
              <span dir="ltr" className="tabular-nums">
                {formatPhone(code.phone)}
              </span>
            </p>
          </div>
          <p dir="ltr" className="rounded-xl border border-dashed border-border px-6 py-3 font-mono text-3xl font-bold tracking-[0.25em] select-all">
            {code.code}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" size="lg" onClick={copy}>
              <IconRenderer name="copy_outlined" width={16} height={16} />
              {copied ? t('codes.sold.copied') : t('codes.sold.copy')}
            </Button>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted">
              <IconRenderer name="whatsapp_outlined" width={16} height={16} />
              {t('codes.sold.whatsapp')}
            </a>
          </div>
          <p className="max-w-sm text-xs text-muted-foreground">{t('codes.sold.hint')}</p>
        </div>
      </Panel>
      <Panel title={t('codes.form.price')}>
        <QuoteLines quote={code} />
      </Panel>
      <div className="flex items-center gap-3">
        <Button size="lg" className="px-5" onClick={onAnother}>
          {t('codes.sold.another')}
        </Button>
        <Link to="/codes" className="text-sm text-muted-foreground hover:text-foreground">
          {t('codes.sold.toList')}
        </Link>
      </div>
    </>
  )
}
