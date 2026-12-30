import { Link } from 'react-router-dom'
import { Prose } from '../components/Prose'
import { lessonNumbers, numberedTitle, pagePath, type CourseConfig } from '../course'
import { keyResults } from './formulas'

/** The key results marked in the lessons of a course, made to be printed. */
export function FormulaSheet({ cfg }: { cfg: CourseConfig }) {
  const numbers = lessonNumbers(cfg.groups)
  return (
    <div className="formulas">
      <button type="button" className="pillbtn" onClick={() => window.print()}>
        Print
      </button>
      {cfg.groups
        .flatMap((g) => g.pages)
        .map((page) => {
          const results = [0, 1].flatMap((part) =>
            keyResults(cfg.content[`./content/${page.id}.${part}.html`] ?? ''),
          )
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
