import { Suspense, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fillTitle } from '../catalogue'
import { pagePath, type CourseConfig } from '../course'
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
  const text = (part: 0 | 1) => fillTitle(cfg.content[`./content/${id}.${part}.html`] ?? '', cfg.slug)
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
            {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={pagePath(next.id)}>
            <small>Next →</small>
            {next.title}
          </Link>
        ) : (
          <span />
        )}
      </div>
    </main>
  )
}
