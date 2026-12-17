import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Same file in zedni-student (src/module/home/components/HtmlAd.tsx): keep both in sync.

/**
 * Paints an admin-written ad (`html` + the `css` the console compiled from its Tailwind classes)
 * inside a shadow root: the ad's CSS can't leak into the app and the app's CSS can't reach in,
 * except the colour variables (--primary, --ink …), which pass through, so the ad follows
 * light and dark mode by itself.
 */
export function HtmlAd({ html, css, className }: { html: string; css: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const dark = useDarkClass()

  useLayoutEffect(() => {
    const el = host.current
    if (!el) return
    const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    // Buttons become spans (see sanitizeAdHtml): keep them inline-block like a button, in the base layer so classes still win
    style.textContent = `:host{display:block}.zd-ad{height:100%}${css}@layer base{[data-zd-button]{display:inline-block;cursor:pointer}}`
    // `dark:` classes match `.dark` on an ancestor; <html> is outside the shadow root, so it's mirrored here
    const box = document.createElement('div')
    box.className = dark ? 'zd-ad dark' : 'zd-ad'
    box.innerHTML = sanitizeAdHtml(html)
    root.replaceChildren(style, box)
  }, [html, css, dark])

  return <div ref={host} className={className} />
}

/** Follows the .dark class on <html> (the theme toggle). */
function useDarkClass() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const root = document.documentElement
    const obs = new MutationObserver(() => setDark(root.classList.contains('dark')))
    obs.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

const BLOCKED = 'script, iframe, frame, frameset, object, embed, link, meta, base, form, input, textarea, select'
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'srcset', 'poster'])

/**
 * Ads are looks only: no scripts, no event handlers, no javascript: links, no forms.
 * Buttons and links stay as they look but do nothing themselves: <button> becomes a <span> with the same
 * classes and <a> loses its href. Tapping them, like tapping anywhere on the ad, does the ad's target
 * («عند النقر» in the console), so an ad has exactly one action.
 */
export function sanitizeAdHtml(html: string) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html')
  doc.body.querySelectorAll(BLOCKED).forEach((n) => n.remove())
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const { name, value } of Array.from(el.attributes)) {
      const n = name.toLowerCase()
      if (n.startsWith('on') || (URL_ATTRS.has(n) && /^\s*(javascript|vbscript|data:(?!image\/(png|jpe?g|gif|webp|avif)))/i.test(value)))
        el.removeAttribute(name)
    }
  })
  doc.body.querySelectorAll('button').forEach((btn) => {
    const span = doc.createElement('span')
    for (const { name, value } of Array.from(btn.attributes)) if (!['type', 'disabled', 'name', 'value', 'form'].includes(name)) span.setAttribute(name, value)
    span.setAttribute('data-zd-button', '')
    span.append(...Array.from(btn.childNodes))
    btn.replaceWith(span)
  })
  doc.body.querySelectorAll('a').forEach((a) => ['href', 'target', 'rel', 'download'].forEach((n) => a.removeAttribute(n)))
  return doc.body.innerHTML
}
