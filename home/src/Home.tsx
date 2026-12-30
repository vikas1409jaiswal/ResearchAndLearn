/// <reference path="../../shared/src/virtual.d.ts" />
import { useCallback, useEffect, useState } from 'react'
import home from 'virtual:home'
import { SkipLink } from '@shared/components/SkipLink'
import { ThemeSelect } from '@shared/components/ThemeSelect'
import { Search } from '@shared/search/Search'
import type { CourseCard } from '@shared/site'
import { CHANGED } from '@shared/progress'
import { useReturn } from '@shared/useReturn'
import { quizMastery, readVisit } from '@shared/visits'
import { Backup } from './Backup'
import { PathView } from './PathView'

const CLASS: Record<string, string> = {
  Mechanical: 'mech',
  Electrical: 'elec',
  Electronics: 'eln',
  'Computer Science': 'cs',
  Common: 'common',
}
const HEADING: Record<string, string> = {
  Mechanical: 'Mechanical engineering',
  Electrical: 'Electrical engineering',
  Electronics: 'Electronics engineering',
  'Computer Science': 'Computer Science',
  Common: 'Common to all branches',
}
const BRANCHES = Object.keys(home.orders)
const bySlug = new Map(home.courses.map((c) => [c.slug, c]))
const inOrder = (branch: string) => home.orders[branch].map((slug) => bySlug.get(slug)!)

/** The courses at home under one heading, in the order they come in the branches. */
function atHome(name: string): CourseCard[] {
  const order = home.orders[name] ?? [...new Set(Object.values(home.orders).flat())]
  return home.courses
    .filter((c) => c.home === name)
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
}

const lessonTitle = (c: CourseCard, id: string) => {
  const page = c.pages.find((p) => p.id === id)
  return page && (page.number ? `${page.number} · ${page.title}` : page.title)
}
/** How far the student has come in a course, from this browser. */
function visited(c: CourseCard) {
  const visit = readVisit(c.slug)
  const lessons = new Set(c.pages.filter((p) => p.number).map((p) => p.id))
  const opened = visit?.opened.filter((id) => lessons.has(id)).length ?? 0
  const title = visit && lessonTitle(c, visit.last)
  return { opened, last: title ? { id: visit.last, title, at: visit.at } : null }
}

function Card({ course, number, branch }: { course: CourseCard; number?: number; branch: string }) {
  const { opened, last } = visited(course)
  const mastery = quizMastery(course.slug)
  const name = number ? `${number}. ${course.title}` : course.title
  return (
    <li className={`card ${CLASS[course.home]}${course.live ? '' : ' soon'}`}>
      <b>
        {course.live ? (
          <a className="open" href={`./${course.slug}/`}>
            {name}
          </a>
        ) : (
          name
        )}
      </b>
      <span>{course.subtitle}</span>
      <i className="pill">
        {course.live
          ? `${course.lessons} lessons${course.labs3d ? ` · ${course.labs3d} 3D lab${course.labs3d > 1 ? 's' : ''}` : ''}`
          : 'planned'}
      </i>
      {number !== undefined && course.home !== branch && (
        <i className="pill">{course.home === 'Common' ? 'all branches' : `from ${course.home}`}</i>
      )}
      {(opened > 0 || mastery !== null) && (
        <span className="progress">
          {opened} of {course.lessons} lessons opened{mastery !== null && ` · mastery ${mastery}%`}
        </span>
      )}
      {last && (
        <a className="continue" href={`./${course.slug}/#/${last.id}`}>
          Continue: {last.title}
        </a>
      )}
    </li>
  )
}

/** The branch and view in the address, so that Back and reload keep them. */
function useView() {
  const read = () => {
    let hash = location.hash.replace(/^#\/?/, '')
    try {
      hash = decodeURIComponent(hash)
    } catch {
      // a broken "%" in a typed address: read as it stands, which names no branch
    }
    const [branch = '', view] = hash.split('/')
    return BRANCHES.includes(branch) ? { branch, path: view === 'path' } : { branch: 'All', path: false }
  }
  const [view, setView] = useState(read)
  useEffect(() => {
    const change = () => setView(read())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return view
}
const address = (branch: string, path: boolean) =>
  branch === 'All' ? '#/' : `#/${encodeURIComponent(branch)}${path ? '/path' : ''}`

export function Home() {
  const { branch, path } = useView()
  // the cards are read from the browser's storage again after Back
  const [, setReturns] = useState(0)
  const reread = useCallback(() => setReturns((n) => n + 1), [])
  useReturn(reread)
  // ... and after an import on this page
  useEffect(() => {
    window.addEventListener(CHANGED, reread)
    return () => window.removeEventListener(CHANGED, reread)
  }, [reread])
  const recent = home.courses
    .map((course) => ({ course, last: visited(course).last }))
    .filter((r) => r.last)
    .sort((a, b) => b.last!.at - a.last!.at)[0]

  return (
    <>
      <SkipLink />
      <main className="home" id="main" tabIndex={-1}>
        <Search root="./" />
        <h1>Research &amp; Learn</h1>
        <p className="sub">
          Interactive notes, playgrounds, worked derivations and quizzes for B.Tech Mechanical, Electrical,
          Electronics and Computer Science. Every topic has something you can drag.
        </p>
        <ThemeSelect />
        {recent && (
          <p className="resume">
            <a href={`./${recent.course.slug}/#/${recent.last!.id}`}>
              Continue: {recent.last!.title} <small>({recent.course.title})</small>
            </a>
          </p>
        )}
        <nav className="bar" aria-label="Branch">
          {['All', ...BRANCHES].map((name) => (
            <a key={name} href={address(name, path)} aria-current={name === branch ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        {branch !== 'All' && (
          <nav className="bar views" aria-label="View">
            <a href={address(branch, false)} aria-current={path ? undefined : 'page'}>
              Courses
            </a>
            <a href={address(branch, true)} aria-current={path ? 'page' : undefined}>
              Path
            </a>
          </nav>
        )}
        {path ? (
          <PathView key={branch} courses={inOrder(branch)} />
        ) : (
          (branch === 'All' ? ['Common', ...BRANCHES] : [branch]).map((name) => {
            const courses = branch === 'All' ? atHome(name) : inOrder(name)
            if (!courses.length) return null
            return (
              <section key={name}>
                <h2>{HEADING[name]}</h2>
                <ul className="grid">
                  {courses.map((c, i) => (
                    <Card
                      key={c.slug}
                      course={c}
                      branch={name}
                      number={branch === 'All' ? undefined : i + 1}
                    />
                  ))}
                </ul>
              </section>
            )
          })
        )}
        <Backup />
      </main>
    </>
  )
}
