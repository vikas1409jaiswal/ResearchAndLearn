/// <reference path="../virtual.d.ts" />
import { Suspense, useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import links from 'virtual:links'
import { fillTitle } from '../catalogue'
import { lessonNumbers, numberedTitle, pagePath, type CourseConfig } from '../course'
import { fillLessons } from '../courseText'
import { headingsIn, splitAtParts } from '../lessonParts'
import { PracticeBlock } from '../practice/PracticeBlock'
import { recordLab } from '../progress'
import type { Ref } from '../site'
import { recordVisit } from '../visits'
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

/** The lessons this one needs or is needed by, within the course and across courses. */
function Related({ label, refs, course }: { label: string; refs?: Ref[]; course: string }) {
  if (!refs?.length) return null
  return (
    <p className="related">
      <b>{label}</b>
      {refs.map((r) => {
        const text = `${r.number ? `${r.number} · ` : ''}${r.title}`
        return r.course === course ? (
          <Link key={r.id} to={pagePath(r.id)}>
            {text}
          </Link>
        ) : (
          <a key={`${r.course}/${r.id}`} href={`../${r.course}/#/${r.id}`}>
            {text} <small>({r.courseTitle})</small>
          </a>
        )
      })}
    </p>
  )
}

/** One page: text, lab, more text, and links to the pages before and after it. */
export function Lesson({ cfg }: { cfg: CourseConfig }) {
  const { id = 'home', '*': part = '' } = useParams()
  const { key } = useLocation()
  // The lesson whose lab has been recorded: a slider sends many events
  const recorded = useRef('')
  const pages = cfg.groups.flatMap((g) => g.pages)
  const i = pages.findIndex((p) => p.id === id)
  // `key` also changes when the same part is chosen again
  const visit = part ? key : ''
  useEffect(() => goTo(part), [id, part, visit])
  const numbers = lessonNumbers(cfg.groups)
  const isLesson = numbers.has(id)
  useEffect(() => {
    if (isLesson) recordVisit(cfg.slug, id)
  }, [cfg.slug, id, isLesson])
  if (i < 0)
    return (
      <main>
        <p>Page not found.</p>
      </main>
    )
  const Lab = cfg.labs[id]
  const text = (part: 0 | 1) =>
    fillLessons(
      fillTitle(cfg.content[`./content/${id}.${part}.html`] ?? '', cfg.slug),
      cfg.groups,
      (key) => links.pages[key],
    )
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
  // Operating a control of the lab counts as using it; the full screen button does not
  const used = (e: { target: EventTarget }) => {
    const control = (e.target as Element).closest('button, input, select')
    if (!isLesson || recorded.current === id || !control || control.matches('.fs')) return
    recorded.current = id
    recordLab(cfg.slug, id)
  }
  return (
    <main key={id}>
      <Prose html={head} />
      <Related label="Needs" refs={links.needs[`${cfg.slug}/${id}`]} course={cfg.slug} />
      <Related label="Used later in" refs={links.used[`${cfg.slug}/${id}`]} course={cfg.slug} />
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
      {lab && (
        <div data-part={standard ? 'lab' : undefined} onClickCapture={used} onChangeCapture={used}>
          {lab}
        </div>
      )}
      <Prose html={after} />
      <PracticeBlock
        key={id}
        course={cfg.slug}
        questions={(cfg.practice ?? []).filter((q) => q.lesson === id && q.kind === 'numeric')}
      />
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
