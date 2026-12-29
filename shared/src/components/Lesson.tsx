import { Suspense, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fillTitle } from '../catalogue'
import { lessonNumbers, numberedTitle, pagePath, type CourseConfig } from '../course'
import { fillLessons } from '../courseText'
import { Prose } from './Prose'

/** One page: text, lab, more text, and links to the pages before and after it. */
export function Lesson({ cfg }: { cfg: CourseConfig }) {
  const { id = 'home' } = useParams()
  const pages = cfg.groups.flatMap((g) => g.pages)
  const i = pages.findIndex((p) => p.id === id)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])
  if (i < 0)
    return (
      <main>
        <p>Page not found.</p>
      </main>
    )
  const Lab = cfg.labs[id]
  const text = (part: 0 | 1) =>
    fillLessons(fillTitle(cfg.content[`./content/${id}.${part}.html`] ?? '', cfg.slug), cfg.groups)
  const numbers = lessonNumbers(cfg.groups)
  const prev = pages[i - 1],
    next = pages[i + 1]
  return (
    <main key={id}>
      <Prose html={text(0)} />
      {Lab && (
        <Suspense
          fallback={
            <div className="lab">
              <header>Loading lab…</header>
            </div>
          }
        >
          <Lab />
        </Suspense>
      )}
      <Prose html={text(1)} />
      <div className="pager">
        {prev ? (
          <Link to={pagePath(prev.id)}>
            <small>← Previous</small>
            {numberedTitle(prev, numbers)}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={pagePath(next.id)}>
            <small>Next →</small>
            {numberedTitle(next, numbers)}
          </Link>
        ) : (
          <span />
        )}
      </div>
    </main>
  )
}
