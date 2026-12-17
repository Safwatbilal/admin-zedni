import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { IconRenderer } from '@/assets/icons/iconRenderer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiError } from '@/lib/api'
import { errorText } from '@/lib/error-text'
import { useLocale, useT } from '@/lib/i18n'
import { AdPreview } from '@/module/ads/components/AdPreview'
import { Chip, DateTime, Field, Segmented, Select } from '@/module/ads/components/FormParts'
import { useAdsList, useDiscounts, useSaveAd } from '@/module/ads/hook'
import { compileAdCss } from '@/module/ads/html/compile'
import { GRADE_SUBJECTS, NORMAL_KINDS, SUBJECTS, TARGET_TYPES, type Ad, type AdInput, type AdTarget, type Discount, type SubjectId, type TargetType } from '@/module/ads/types'
import { Panel, Skeleton } from '@/module/students/components/Panel'
import { formatDate } from '@/module/students/format'
import { GRADES, type Grade } from '@/module/students/types'

/** Starting point for a new HTML ad: shows the slot size and a few theme classes. */
const HTML_STARTER = `<div class="flex h-[150px] items-center gap-4 bg-primary p-5 text-primary-foreground">
  <div class="min-w-0 flex-1">
    <p class="text-xs font-bold opacity-80">عرض لفترة محدودة</p>
    <h3 class="mt-1 text-xl leading-tight font-black">كل موادّ الصف باشتراك واحد</h3>
    <span class="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-black text-primary">اشترك الآن</span>
  </div>
  <div class="grid size-20 shrink-0 rotate-6 place-items-center rounded-2xl bg-white/15 text-3xl font-black" dir="ltr">30%</div>
</div>`

const EMPTY: AdInput = { kind: 'offer', title: '', target: { type: 'subscribe', bundle: true }, design: 'card', published: true }

/** The title a discount ad starts with, from its discount: «خصم 30% على كل المواد». The admin can change it. */
function discountTitle(d: Discount, t: ReturnType<typeof useT>) {
  const on = !d.subjects || d.subjects.length === GRADE_SUBJECTS[d.grade].length ? t('ads.form.onAll') : d.subjects.map((s) => t(`subjects.${s}`)).join('، ')
  return (d.type === 'percent' && d.percent ? t('ads.form.autoPercent', { percent: d.percent, on }) : t('ads.form.autoAmount', { on })).slice(0, 60)
}

/** Percents written in a title, e.g. "خصم 30%" → [30]. */
const titlePercents = (title: string) => [...title.matchAll(/(\d+)\s*[%٪]/g)].map((m) => Number(m[1]))

/** Ad without the server-only fields, ready for the form. */
const toInput = ({ id: _id, order: _order, ...rest }: Ad): AdInput => rest

/** /ads/new and /ads/:id */
export default function AdEdit() {
  const t = useT()
  const { id: param } = useParams()
  const id = param ? Number(param) : undefined
  const { data: ads, isPending } = useAdsList()
  const existing = id ? ads?.find((a) => a.id === id) : undefined

  if (id && isPending)
    return (
      <Page title={t('ads.edit')}>
        <Skeleton className="h-96 w-full rounded-2xl" />
      </Page>
    )
  if (id && !existing)
    return (
      <Page title={t('ads.edit')}>
        <p className="text-sm text-muted-foreground">{t('errors.notFound')}</p>
      </Page>
    )
  return (
    <Page title={t(id ? 'ads.edit' : 'ads.new')}>
      <AdForm key={id ?? 'new'} id={id} initial={existing ? toInput(existing) : EMPTY} />
    </Page>
  )
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  const t = useT()
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-6 lg:p-8">
      <div className="flex items-center gap-3">
        <Link to="/ads" aria-label={t('common.back')} className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted">
          <IconRenderer name="arrow_right_outlined" width={18} height={18} />
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
      </div>
      {children}
    </div>
  )
}

function AdForm({ id, initial }: { id?: number; initial: AdInput }) {
  const t = useT()
  const navigate = useNavigate()
  const locale = useLocale()
  const save = useSaveAd(id)
  const [ad, setAd] = useState<AdInput>(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [css, setCss] = useState(initial.css ?? '')
  const [cssError, setCssError] = useState(false)
  const set = (patch: Partial<AdInput>) => setAd((a) => ({ ...a, ...patch }))
  const isDiscount = ad.kind === 'discount'
  const { data: discounts } = useDiscounts()
  const linked = discounts?.find((d) => d.id === ad.discountId)
  // A discount ad ends with its discount, and its percent (on the stub) is the discount's
  const shown: AdInput = isDiscount && linked ? { ...ad, endsAt: linked.endsAt } : ad
  const percent = isDiscount && linked?.type === 'percent' ? linked.percent : null
  // The title is the admin's text: warn when the percent written in it isn't the discount's
  const wrongPercent = percent != null && titlePercents(ad.title).some((n) => n !== percent)

  /** Linking a discount points the ad at it: its grade, a tap opens subscribing to its subjects, and an empty
   * (or still automatic) title is filled from it. */
  const pickDiscount = (value: string) => {
    const d = discounts?.find((x) => x.id === Number(value))
    if (!value || !d) return set({ discountId: undefined })
    const all = !d.subjects || d.subjects.length === GRADE_SUBJECTS[d.grade].length
    const old = linked ? discountTitle(linked, t) : ''
    set({
      discountId: d.id,
      grades: [d.grade],
      target: all ? { type: 'subscribe', bundle: true } : { type: 'subscribe', subjects: d.subjects! },
      title: !ad.title.trim() || ad.title === old ? discountTitle(d, t) : ad.title,
    })
  }

  // Live preview: compile the HTML's classes a moment after typing stops
  useEffect(() => {
    if (ad.design !== 'html') return
    const timer = setTimeout(() => {
      compileAdCss(ad.html ?? '').then(
        (out) => {
          setCss(out)
          setCssError(false)
        },
        () => setCssError(true),
      )
    }, 300)
    return () => clearTimeout(timer)
  }, [ad.design, ad.html])

  const validate = () => {
    const e: Record<string, string> = {}
    if (!ad.title.trim()) e.title = 'validation.required'
    if (ad.design === 'html' && !ad.html?.trim()) e.html = 'validation.required'
    const tg = ad.target
    if (tg.type === 'lesson' && !tg.lesson.trim()) e.target = 'validation.required'
    if (tg.type === 'page' && !tg.path.startsWith('/')) e.target = 'ads.errors.path'
    if (tg.type === 'url' && !/^https?:\/\/\S+$/.test(tg.url)) e.target = 'ads.errors.url'
    if (ad.design === 'card' && ad.kind === 'event' && !ad.eventAt) e.eventAt = 'validation.required'
    if (isDiscount && !ad.discountId) e.discountId = 'validation.required'
    // A normal ad always has an end; a discount ad ends with its discount
    if (!isDiscount && !ad.endsAt) e.endsAt = 'validation.required'
    if (!isDiscount && ad.startsAt && ad.endsAt && ad.startsAt >= ad.endsAt) e.endsAt = 'ads.errors.endsBeforeStart'
    return e
  }

  const onSubmit = async () => {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      const body: AdInput = { ...ad, title: ad.title.trim() }
      if (ad.design === 'html') {
        body.css = await compileAdCss(ad.html ?? '')
      } else {
        delete body.html
        delete body.css
      }
      // Fields that don't apply are sent empty, so old values can't linger (the backend clears them too)
      if (isDiscount) {
        body.endsAt = null
        body.grades = linked ? [linked.grade] : body.grades
      } else body.discountId = null
      if (ad.design === 'html' || ad.kind !== 'event') body.eventAt = null
      await save.mutateAsync(body)
      navigate('/ads')
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields)
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-5">
        <Panel title={t('ads.form.type')}>
          <div className="space-y-4">
            <Segmented
              value={isDiscount ? 'discount' : 'normal'}
              options={[
                { value: 'normal', label: t('ads.type.normal'), hint: t('ads.type.normalHint') },
                { value: 'discount', label: t('ads.type.discount'), hint: t('ads.type.discountHint') },
              ]}
              onChange={(v) => (v === 'discount' ? set({ kind: 'discount' }) : set({ kind: 'offer', discountId: undefined }))}
            />
            {isDiscount && (
              <Field label={t('ads.form.discount')} hint={discounts && !discounts.length ? t('ads.form.noDiscounts') : t('ads.form.discountHint')} error={errors.discountId}>
                <div className="flex items-center gap-3">
                  <Select value={ad.discountId ? String(ad.discountId) : ''} onChange={pickDiscount}>
                    <option value="">{t('ads.form.pickDiscount')}</option>
                    {discounts?.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {t(`grades.${d.grade}`)} · {t(`discounts.state.${d.status}`)}
                      </option>
                    ))}
                  </Select>
                  <Link to="/discounts/new" className="shrink-0 text-sm text-primary hover:underline">
                    {t('discounts.new')}
                  </Link>
                </div>
              </Field>
            )}
          </div>
        </Panel>

        <Panel title={t('ads.form.design')}>
          <Segmented
            value={ad.design}
            options={[
              { value: 'card', label: t('ads.design.card'), hint: t('ads.design.cardHint') },
              { value: 'html', label: t('ads.design.html'), hint: t('ads.design.htmlHint') },
            ]}
            onChange={(design) => set({ design, html: design === 'html' && !ad.html ? HTML_STARTER : ad.html })}
          />
        </Panel>

        <Panel title={t('ads.form.content')}>
          <div className="space-y-4">
            {ad.design === 'card' && !isDiscount && (
              <Field label={t('ads.form.kind')}>
                <Select value={ad.kind} onChange={(kind) => set({ kind: kind as AdInput['kind'] })}>
                  {NORMAL_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {t(`ads.kind.${k}`)}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <Field label={t('ads.form.title')} hint={ad.design === 'html' ? t('ads.form.titleHtmlHint') : t('ads.form.titleHint')} error={errors.title}>
              <Input value={ad.title} maxLength={60} onChange={(e) => set({ title: e.target.value })} aria-invalid={!!errors.title} />
              {wrongPercent && <p className="text-xs text-warning">{t('ads.form.percentMismatch', { percent: percent! })}</p>}
            </Field>

            {ad.design === 'card' ? (
              <>
                <Field label={t('ads.form.text')} hint={t('ads.form.optional')}>
                  <Input value={ad.text ?? ''} maxLength={80} onChange={(e) => set({ text: e.target.value || undefined })} />
                </Field>
                <Field label={t('ads.form.cta')} hint={t('ads.form.ctaHint')}>
                  <Input value={ad.cta ?? ''} maxLength={20} onChange={(e) => set({ cta: e.target.value || undefined })} />
                </Field>
                {ad.kind === 'event' && (
                  <Field label={t('ads.form.eventAt')} error={errors.eventAt}>
                    <DateTime value={ad.eventAt} onChange={(eventAt) => set({ eventAt })} />
                  </Field>
                )}
              </>
            ) : (
              <Field label={t('ads.form.html')} hint={t('ads.form.htmlHint')} error={errors.html ?? (cssError ? 'ads.errors.compile' : undefined)}>
                <textarea
                  dir="ltr"
                  spellCheck={false}
                  value={ad.html ?? ''}
                  onChange={(e) => set({ html: e.target.value })}
                  className="block min-h-72 w-full resize-y rounded-lg border border-input bg-transparent p-3 font-mono text-[13px] leading-relaxed outline-none focus-visible:border-primary"
                />
              </Field>
            )}
          </div>
        </Panel>

        <Panel title={t('ads.form.target')}>
          <TargetFields target={ad.target} onChange={(target) => set({ target })} error={errors.target} />
        </Panel>

        <Panel title={t('ads.form.audience')}>
          <div className="space-y-4">
            {isDiscount ? (
              <Field label={t('ads.form.grades')}>
                <p className="flex h-8 items-center text-sm text-muted-foreground">
                  {linked ? t('ads.form.gradeOfDiscount', { grade: t(`grades.${linked.grade}`) }) : t('ads.form.pickDiscount')}
                </p>
              </Field>
            ) : (
            <Field label={t('ads.form.grades')} hint={t('ads.form.gradesHint')}>
              <div className="flex flex-wrap gap-2">
                {GRADES.map((g) => (
                  <Chip
                    key={g}
                    on={!!ad.grades?.includes(g)}
                    onClick={() => {
                      const has = ad.grades?.includes(g)
                      const grades = has ? ad.grades!.filter((x) => x !== g) : [...(ad.grades ?? []), g]
                      set({ grades: grades.length ? (grades as Grade[]) : undefined })
                    }}
                  >
                    {t(`grades.${g}`)}
                  </Chip>
                ))}
              </div>
            </Field>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t('ads.form.startsAt')} hint={t('ads.form.startsAtHint')} error={errors.startsAt}>
                <DateTime value={ad.startsAt} onChange={(startsAt) => set({ startsAt })} />
              </Field>
              {isDiscount ? (
                <Field label={t('ads.form.endsAt')}>
                  <p className="flex h-8 items-center text-sm text-muted-foreground">
                    {linked ? t('ads.form.endsWithDiscountOn', { date: formatDate(locale, linked.endsAt) }) : t('ads.form.endsWithDiscount')}
                  </p>
                </Field>
              ) : (
                <Field label={t('ads.form.endsAt')} hint={t('ads.form.endsAtHint')} error={errors.endsAt}>
                  <DateTime value={ad.endsAt} onChange={(endsAt) => set({ endsAt })} />
                </Field>
              )}
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input type="checkbox" checked={ad.published} onChange={(e) => set({ published: e.target.checked })} className="size-4 accent-primary" />
              {t('ads.form.published')}
            </label>
          </div>
        </Panel>

        <div className="flex items-center gap-3">
          <Button size="lg" className="px-5" onClick={onSubmit} disabled={save.isPending}>
            {save.isPending ? t('ads.form.saving') : t('ads.form.save')}
          </Button>
          <Link to="/ads" className="text-sm text-muted-foreground hover:text-foreground">
            {t('common.cancel')}
          </Link>
          {save.isError && <p className="text-sm text-destructive">{errorText(t, save.error)}</p>}
        </div>
      </div>

      <div className="space-y-2 lg:sticky lg:top-6">
        <p className="text-sm font-medium text-muted-foreground">{t('ads.form.preview')}</p>
        <AdPreview ad={shown} css={css} percent={percent} />
        {ad.design === 'html' && <p className="max-w-[360px] text-xs leading-relaxed text-muted-foreground">{t('ads.form.previewHtmlHint')}</p>}
      </div>
    </div>
  )
}

function TargetFields({ target, onChange, error }: { target: AdTarget; onChange: (t: AdTarget) => void; error?: string }) {
  const t = useT()
  const blank: Record<TargetType, AdTarget> = {
    subscribe: { type: 'subscribe', bundle: true },
    subject: { type: 'subject', subject: 'math' },
    lesson: { type: 'lesson', lesson: '' },
    page: { type: 'page', path: '/' },
    url: { type: 'url', url: 'https://' },
    none: { type: 'none' },
  }
  return (
    <div className="space-y-4">
      <Field label={t('ads.form.targetType')}>
        <Select value={target.type} onChange={(type) => onChange(blank[type as TargetType])}>
          {TARGET_TYPES.map((k) => (
            <option key={k} value={k}>
              {t(`ads.target.${k}`)}
            </option>
          ))}
        </Select>
      </Field>

      {target.type === 'subscribe' && (
        <>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={!!target.bundle}
              onChange={(e) => onChange({ type: 'subscribe', bundle: e.target.checked || undefined, subjects: e.target.checked ? undefined : target.subjects })}
              className="size-4 accent-primary"
            />
            {t('ads.form.bundle')}
          </label>
          {!target.bundle && (
            <Field label={t('ads.form.subjects')} hint={t('ads.form.subjectsHint')}>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((s) => (
                  <Chip
                    key={s}
                    on={!!target.subjects?.includes(s)}
                    onClick={() => {
                      const has = target.subjects?.includes(s)
                      const subjects = has ? target.subjects!.filter((x) => x !== s) : [...(target.subjects ?? []), s]
                      onChange({ type: 'subscribe', subjects: subjects.length ? subjects : undefined })
                    }}
                  >
                    {t(`subjects.${s}`)}
                  </Chip>
                ))}
              </div>
            </Field>
          )}
        </>
      )}
      {target.type === 'subject' && (
        <Field label={t('ads.target.subject')}>
          <Select value={target.subject} onChange={(subject) => onChange({ type: 'subject', subject: subject as SubjectId })}>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {t(`subjects.${s}`)}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {target.type === 'lesson' && (
        <Field label={t('ads.form.lesson')} hint={t('ads.form.lessonHint')} error={error}>
          <Input dir="ltr" value={target.lesson} onChange={(e) => onChange({ type: 'lesson', lesson: e.target.value.trim() })} aria-invalid={!!error} />
        </Field>
      )}
      {target.type === 'page' && (
        <Field label={t('ads.form.path')} hint={t('ads.form.pathHint')} error={error}>
          <Input dir="ltr" value={target.path} onChange={(e) => onChange({ type: 'page', path: e.target.value.trim() })} aria-invalid={!!error} />
        </Field>
      )}
      {target.type === 'url' && (
        <Field label={t('ads.form.url')} error={error}>
          <Input dir="ltr" value={target.url} onChange={(e) => onChange({ type: 'url', url: e.target.value.trim() })} aria-invalid={!!error} />
        </Field>
      )}
    </div>
  )
}
