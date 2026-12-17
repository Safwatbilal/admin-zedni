/**
 * Turns the HTML + Tailwind an admin writes into ready CSS, at save time.
 *
 * The student app is built once: Tailwind only ships the classes it saw in its own code, so a class
 * typed here later would have no CSS there. So the console compiles the ad's classes with the same
 * Tailwind version and the same theme (styles/theme.css) and sends `{ html, css }` to the backend.
 * The student app only paints them (HtmlAd), no Tailwind at runtime, no update needed.
 *
 * Tailwind (~250 KB) loads on first use, only on the ad editor.
 */

let compiler: Promise<{ build(candidates: string[]): string }> | null = null

function load() {
  compiler ??= (async () => {
    const [{ compile }, tailwind, theme] = await Promise.all([
      import('tailwindcss'),
      import('tailwindcss/index.css?raw'),
      import('@/styles/theme.css?raw'),
    ])
    const sheets: Record<string, string> = { tailwindcss: tailwind.default, theme: theme.default }
    return compile('@import "tailwindcss";\n@import "theme";', {
      base: '/',
      loadStylesheet: async (id) => ({ content: sheets[id] ?? '', base: '/', path: id }),
    })
  })()
  compiler.catch(() => (compiler = null))
  return compiler
}

/**
 * Every word that could be a class. Tailwind ignores the ones that aren't, so a loose split is fine
 * (that is what its own scanner does). Covers class="…" and words in <style> or text alike.
 */
const candidates = (html: string) => [...new Set(html.split(/[\s"'`<>=]+/).filter((w) => w && w.length < 120))]

export async function compileAdCss(html: string): Promise<string> {
  const css = (await load()).build(candidates(html))
  return shadowSafe(css)
}

/**
 * Inside a shadow root `@property` is ignored, so the defaults Tailwind gives its helper variables
 * (`--tw-shadow`, `--tw-ring-*`, `--tw-rotate-*` …) would be missing and shadows, rings and transforms
 * would break. Tailwind already writes the same defaults as plain rules for old browsers, behind an
 * `@supports`; dropping that condition makes them always apply. The license banner goes too.
 */
function shadowSafe(css: string) {
  return css
    .replace(/^\/\*![^*]*\*\/\s*/, '')
    .replace(/(@layer properties\s*\{\s*)@supports[^{]+\{([\s\S]*?\})\s*\}(\s*\})/, '$1$2$3')
}
