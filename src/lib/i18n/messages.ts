import ar from '../../../messages/ar.json'
import type { Locale } from './config'

/** ترجمة بلا React (نفس student)، فالكود اللي برا المكوّنات بيقدر يستعملها. */

type MessageTree = { [key: string]: string | MessageTree }
export type Vars = Record<string, string | number>

const MESSAGES: Record<Locale, MessageTree> = { ar }

function lookup(tree: MessageTree, key: string): string | undefined {
  let node: string | MessageTree | undefined = tree
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = node[part]
  }
  return typeof node === 'string' ? node : undefined
}

/**
 * `{name}` placeholders, plus a minimal plural form:
 * `{count, plural, one {# lesson} other {# lessons}}`.
 */
function interpolate(template: string, locale: Locale, vars?: Vars): string {
  if (!vars) return template
  const nf = new Intl.NumberFormat(intlLocale(locale))
  const withPlurals = template.replace(/\{(\w+), plural, ((?:[=\w]+ \{[^}]*\}\s*)+)\}/g, (_, name: string, body: string) => {
    const n = Number(vars[name] ?? 0)
    const forms: Record<string, string> = {}
    body.replace(/([=\w]+) \{([^}]*)\}/g, (_m: string, k: string, v: string) => {
      forms[k] = v
      return ''
    })
    const rule = new Intl.PluralRules(intlLocale(locale)).select(n)
    const exact = forms[`=${n}`]
    const chosen = exact ?? forms[rule] ?? forms.other ?? ''
    return chosen.replace(/#/g, nf.format(n))
  })
  return withPlurals.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name]
    if (value === undefined) return match
    return typeof value === 'number' ? nf.format(value) : value
  })
}

/** أرقام إنكليزية (0-9) متل قواعد هوية SYREUS. */
export function intlLocale(locale: Locale): string {
  return locale === 'ar' ? 'ar-SY-u-nu-latn' : 'en-US'
}

export function translate(locale: Locale, key: string, vars?: Vars): string {
  const template = lookup(MESSAGES[locale], key)
  if (template === undefined) return key
  return interpolate(template, locale, vars)
}
