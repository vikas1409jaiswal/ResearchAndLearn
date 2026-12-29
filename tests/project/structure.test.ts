// Rules of the repository (CLAUDE.md)
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courses, list, pageIds, read } from '../support/courses.ts'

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
    const ids = pageIds(course)
    const broken = list(`${course}/src/content`).flatMap((file) =>
      [...read(`${course}/src/content/${file}`).matchAll(/href="#\/([^"]*)"/g)]
        .filter((m) => m[1] && !ids.includes(m[1]))
        .map((m) => `${file} -> ${m[1]}`),
    )
    assert.deepEqual(broken, [])
  })
}
