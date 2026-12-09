import renderMathInElement from 'katex/contrib/auto-render'
import { useLayoutEffect, useRef } from 'react'
import { MACROS } from './Tex'

/** Lesson text (HTML fragment with $…$ / $$…$$ math). Math is typeset after render. */
export function Prose({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (ref.current)
      renderMathInElement(ref.current, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        macros: { ...MACROS },
        throwOnError: false,
      })
  }, [html])
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
}
