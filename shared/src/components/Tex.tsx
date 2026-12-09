import katex from 'katex'
import { useMemo } from 'react'

export const MACROS = {
  '\\rot': '{}^{#1}_{#2}R',
  '\\tf': '{}^{#1}_{#2}T',
  '\\vq': '{}^{#1}\\bar{#2}',
  '\\Rot': '\\mathrm{Rot}',
  '\\Trans': '\\mathrm{Trans}',
}

export function texHtml(s: string, display = false): string {
  return katex.renderToString(s, { displayMode: display, throwOnError: false, macros: { ...MACROS } })
}

/** Renders a TeX string with KaTeX. */
export function Tex({ children, display = false }: { children: string; display?: boolean }) {
  const html = useMemo(() => texHtml(children, display), [children, display])
  return <span className={display ? 'eq' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
}
