import { Fragment, useState } from 'react'
import type { CourseCard } from '@shared/site'
import { before, direct, levels } from './path'

const WIDTH = 170,
  HEIGHT = 76,
  GAP_X = 36,
  GAP_Y = 14

/** The courses of a branch in levels, with a line from each to what it needs. A list on a narrow screen. */
export function PathView({ courses }: { courses: CourseCard[] }) {
  const [chosen, setChosen] = useState('')
  const level = levels(courses)
  const columns: CourseCard[][] = []
  for (const c of courses) (columns[level.get(c.slug)!] ??= []).push(c)
  const place = new Map(
    columns.flatMap((column, x) =>
      column.map((c, y) => [c.slug, { x: x * (WIDTH + GAP_X), y: y * (HEIGHT + GAP_Y) }] as const),
    ),
  )
  const earlier = chosen ? before(chosen, courses) : new Set<string>()
  const marked = (slug: string) => (slug === chosen ? ' chosen' : earlier.has(slug) ? ' earlier' : '')
  const title = (slug: string) => courses.find((c) => c.slug === slug)?.title
  const open = courses.find((c) => c.slug === chosen)
  const height = Math.max(...columns.map((c) => c.length)) * (HEIGHT + GAP_Y)

  return (
    <section aria-label="Learning path">
      <p className="hint" role="status">
        {!open
          ? 'Choose a course to see what comes before it.'
          : earlier.size
            ? `Before ${open.title}: ${courses
                .filter((c) => earlier.has(c.slug))
                .map((c) => c.title)
                .join(', ')}.`
            : `${open.title} needs no earlier course.`}{' '}
        {open?.live && <a href={`./${open.slug}/`}>Open {open.title}</a>}
      </p>
      <div className="path">
        <div
          className="graph"
          style={{ width: columns.length * (WIDTH + GAP_X) - GAP_X, height: height - GAP_Y }}
        >
          <svg aria-hidden="true">
            {courses.flatMap((c) =>
              direct(c.slug, courses).map((n) => {
                const from = place.get(n)!,
                  to = place.get(c.slug)!
                const x1 = from.x + WIDTH,
                  y1 = from.y + HEIGHT / 2,
                  y2 = to.y + HEIGHT / 2,
                  mid = (x1 + to.x) / 2
                const on = marked(c.slug) && marked(n)
                return (
                  <path
                    key={`${n}>${c.slug}`}
                    className={on ? 'on' : ''}
                    d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${to.x},${y2}`}
                  />
                )
              }),
            )}
          </svg>
          {columns.map((column, x) => (
            <Fragment key={x}>
              <h3 className="level">Level {x + 1}</h3>
              <ol aria-label={`Level ${x + 1}`}>
                {column.map((c) => (
                  <li key={c.slug} style={{ left: place.get(c.slug)!.x, top: place.get(c.slug)!.y }}>
                    <button
                      type="button"
                      className={`node${marked(c.slug)}${c.live ? '' : ' soon'}`}
                      aria-pressed={c.slug === chosen}
                      onClick={() => setChosen(c.slug === chosen ? '' : c.slug)}
                    >
                      {c.title}
                      {!c.live && <small className="planned"> · planned</small>}
                    </button>
                    <small className="needs">
                      {c.needs.filter((n) => place.has(n)).length
                        ? `needs: ${c.needs
                            .filter((n) => place.has(n))
                            .map(title)
                            .join(', ')}`
                        : 'no earlier course'}
                    </small>
                  </li>
                ))}
              </ol>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
