import { Suspense, useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { fillTitle } from '../catalogue'
import { lessonNumbers, numberedTitle, pagePath, type CourseConfig } from '../course'
import { fillLessons } from '../courseText'
import { headingsIn, splitAtParts } from '../lessonParts'
import { Prose } from './Prose'

/** Scrolls to a part of the page, or to the top when there is no such part. */
function goTo(part: string) {
  const element = part && document.querySelector(`main [data-part="${CSS.escape(part)}"]`)
  if (element) element.scrollIntoView()
  else window.scrollTo(0, 0)
}

/** Runs when the lab beside it has loaded, which moves the text below it. */
function LabLoaded({ part }: { part: string }) {
  useEffect(() => {
    if (part) goTo(part)
    // Only once: later moves are made by the effect of the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

/** One page: text, lab, more text, and links to the pages before and after it. */
export function Lesson({ cfg }: { cfg: CourseConfig }) {
  const { id = 'home', '*': part = '' } = useParams()
  const { key } = useLocation()
  const pages = cfg.groups.flatMap((g) => g.pages)
  const i = pages.findIndex((p) => p.id === id)
  // `key` also changes when the same part is chosen again
  const visit = part ? key : ''
  useEffect(() => goTo(part), [id, part, visit])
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
  const before = text(0),
    after = text(1)
  const standard = pages[i].standard === 1
  const [head, parts] = standard ? splitAtParts(before) : [before, '']
  const lab = Lab && (
    <Suspense
      fallback={
        <div className="lab">
          <header>Loading lab…</header>
        </div>
      }
    >
      <Lab />
      <LabLoaded part={part} />
    </Suspense>
  )
  const prev = pages[i - 1],
    next = pages[i + 1]
  return (
    <main key={id}>
      <Prose html={head} />
      {standard && (
        <nav className="onpage" aria-label="On this page">
          <b>On this page</b>
          <ul>
            {[
              ...headingsIn(parts),
              ...(Lab ? [{ part: 'lab', title: 'Lab' }] : []),
              ...headingsIn(after),
            ].map((h) => (
              <li key={h.part}>
                <Link to={`${pagePath(id)}/${h.part}`} dangerouslySetInnerHTML={{ __html: h.title }} />
              </li>
            ))}
          </ul>
        </nav>
      )}
      {parts && <Prose html={parts} />}
      {standard && lab ? <div data-part="lab">{lab}</div> : lab}
      <Prose html={after} />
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
