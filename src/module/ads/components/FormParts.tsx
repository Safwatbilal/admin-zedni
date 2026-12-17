import type { ReactNode } from 'react'
import { Input } from '@/components/ui/input'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { fromLocalInput, toLocalInput } from '../time'

// Small form parts shared by the ad and discount editors.

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  const t = useT()
  return (
    <div className="space-y-1.5">
      {label && <p className="text-sm font-medium">{label}</p>}
      {children}
      {error ? <p className="text-xs text-destructive">{t(error)}</p> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function Select({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-8 w-full cursor-pointer rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-primary"
    >
      {children}
    </select>
  )
}

export function NumberField({ label, value, onChange, error }: { label: string; value?: number; onChange: (v?: number) => void; error?: string }) {
  return (
    <Field label={label} error={error}>
      <Input
        type="number"
        inputMode="numeric"
        min={0}
        dir="ltr"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        aria-invalid={!!error}
      />
    </Field>
  )
}

export function DateTime({ value, onChange }: { value?: string | null; onChange: (iso?: string) => void }) {
  return <Input type="datetime-local" dir="ltr" value={toLocalInput(value)} onChange={(e) => onChange(fromLocalInput(e.target.value))} />
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors',
        on ? 'border-primary bg-primary/10 font-medium text-primary' : 'border-border text-muted-foreground hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}

export function Segmented<V extends string>({ value, options, onChange }: { value: V; options: { value: V; label: string; hint: string }[]; onChange: (v: V) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'cursor-pointer rounded-xl border p-3.5 text-start transition-colors',
            value === o.value ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/60',
          )}
        >
          <span className={cn('block text-sm font-bold', value === o.value && 'text-primary')}>{o.label}</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{o.hint}</span>
        </button>
      ))}
    </div>
  )
}
