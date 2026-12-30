import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Prose } from '../components/Prose'
import { loadTexts, type Texts } from '../content'
import { lessonNumbers, numberedTitle, pagePath, type CourseConfig } from '../course'
import { keyResults } from './formulas'

/** The key results marked in the lessons of a course, made to be printed. */
export function FormulaSheet({ cfg }: { cfg: CourseConfig }) {
  const numbers = lessonNumbers(cfg.groups)
  const [texts, setTexts] = useState<Map<string, Texts>>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const ids = cfg.groups.flatMap((g) => g.pages).map((p) => p.id)
    Promise.all(ids.map(async (id) => [id, await loadTexts(cfg, id)] as const)).then(
      (all) => setTexts(new Map(all)),
      () => setFailed(true),
    )
  }, [cfg])
  if (failed)
    return (
      <>
        <p role="alert">The results could not be loaded. Check the connection.</p>
        <button type="button" className="pillbtn" onClick={() => location.reload()}>
          Try again
        </button>
      </>
    )
  if (!texts) return <p>Collecting the results…</p>
  return (
    <div className="formulas">
      <button type="button" className="pillbtn" onClick={() => window.print()}>
        Print
      </button>
      {cfg.groups
        .flatMap((g) => g.pages)
        .map((page) => {
          const results = (texts.get(page.id) ?? []).flatMap(keyResults)
          if (!results.length) return null
          return (
            <section key={page.id}>
              <h2>
                <Link to={pagePath(page.id)}>{numberedTitle(page, numbers)}</Link>
              </h2>
              {results.map((r) => (
                <div key={r.label}>
                  <h3>{r.label}</h3>
                  <Prose html={r.html} />
                </div>
              ))}
            </section>
          )
        })}
    </div>
  )
}
