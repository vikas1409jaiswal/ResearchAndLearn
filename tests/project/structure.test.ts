// Rules of the repository (CLAUDE.md)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PARTS } from '../../shared/src/lessonParts.ts'
import { courses, filesIn, list, pageIds, read } from '../support/courses.ts'

/** Links to a page of the course that does not exist. What follows the id names a part of the page. */
const brokenLinks = (files: { path: string; code: string }[], ids: string[]): string[] =>
  files.flatMap(({ path, code }) =>
    [...code.matchAll(/href="#\/([^"]*)"/g)]
      .filter((m) => {
        const [id, part, ...more] = m[1].split('/')
        const known = part === undefined || part === 'lab' || (PARTS as readonly string[]).includes(part)
        return m[1] && (!ids.includes(id) || !known || more.length)
      })
      .map((m) => `${path} -> ${m[1]}`),
  )

/** Pages with neither a content file nor a lab: their address would open nothing. */
const emptyPages = (ids: string[], contentFiles: string[], lessons: string): string[] =>
  ids.filter(
    (id) =>
      !contentFiles.some((file) => file === `${id}.0.html` || file === `${id}.1.html`) &&
      !new RegExp(`^ {4}'?${id}'?: lazy\\(`, 'm').test(lessons),
  )

for (const course of courses) {
  test(`${course}: has what the app needs`, () => {
    assert.match(read(`${course}/index.html`), /src="\.\/src\/main\.tsx"/)
    assert.ok(list(`${course}/src/labs`).length, 'no labs')
    // The folder's name, which is the key in catalogue.json
    assert.equal(read(`${course}/src/lessons.ts`).match(/^ {2}slug: '([^']*)',$/m)?.[1], course)
  })

  test(`${course}: page ids are unique and every content file belongs to a page`, () => {
    const ids = pageIds(course)
    assert.deepEqual(
      ids.filter((id, i) => ids.indexOf(id) !== i),
      [],
    )
    const orphans = list(`${course}/src/content`).filter((f) => !ids.includes(f.replace(/\.[01]\.html$/, '')))
    assert.deepEqual(orphans, [])
  })

  test(`${course}: links between pages lead somewhere`, () => {
    assert.deepEqual(brokenLinks(filesIn(course, /\.(html|tsx)$/), pageIds(course)), [])
  })

  test(`${course}: every page has text or a lab`, () => {
    const files = list(`${course}/src/content`)
    assert.deepEqual(emptyPages(pageIds(course), files, read(`${course}/src/lessons.ts`)), [])
  })
}

test('a link to a part of a page must name a known part', () => {
  const links = (href: string) => brokenLinks([{ path: 'a.html', code: `<a href="${href}">x</a>` }], ['07'])
  assert.deepEqual([...links('#/07/derivation'), ...links('#/07/lab')], [])
  for (const href of ['#/07/nothing', '#/09/lab', '#/07/lab/x']) assert.equal(links(href).length, 1, href)
})

test('the checks report a broken link and an empty page', () => {
  const code = '<a href="#/">Home</a> <a href="#/01">A</a> <a href="#/09">B</a>'
  assert.deepEqual(brokenLinks([{ path: 'a.html', code }], ['home', '01']), ['a.html -> 09'])
  const lessons = "  labs: {\n    '02': lazy(() => import('./labs/L02')),\n  }"
  assert.deepEqual(emptyPages(['01', '02', '03'], ['01.0.html'], lessons), ['03'])
})
