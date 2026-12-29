// Spec 07: CI opens only the courses that a change can break
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { courses, pageIds } from '../support/courses.ts'
import { affected, share } from './affected.ts'

const all = ['heat-transfer', 'power-electronics', 'power-systems', 'thermodynamics']

const cases: [name: string, files: string[], expected: string[]][] = [
  ['one course', ['heat-transfer/src/labs/L01Wall.tsx', 'heat-transfer/package.json'], ['heat-transfer']],
  [
    'several courses, and a document',
    ['thermodynamics/src/lib/steam.ts', 'README.md', 'heat-transfer/src/content/01.0.html'],
    ['heat-transfer', 'thermodynamics'],
  ],
  ['shared/', ['shared/src/numeric.ts'], all],
  ['shared/ next to a course', ['heat-transfer/src/lessons.ts', 'shared/src/styles.css'], all],
  ['the browser test', ['tests/browser/visit.ts'], all],
  ['its support files', ['tests/support/courses.ts'], all],
  ['the workflow', ['.github/workflows/ci.yml'], all],
  ['documents only', ['README.md', 'COURSES.md', '.claude/spec/07-lab-tests.md'], []],
  ['unit tests only', ['tests/thermodynamics/steam.test.ts'], []],
  ['folders whose name only begins alike', ['heat-transfer-old/a.ts', 'power/a.ts', 'shared-old/a.ts'], []],
  ['a course name deeper in a path', ['robotics-docs/thermodynamics/index.html'], []],
  ['a deleted course', ['old-course/src/lessons.ts', 'power-systems/src/lessons.ts'], ['power-systems']],
  ['nothing', [], []],
]
for (const [name, files, expected] of cases)
  test(`affected courses: ${name}`, () => assert.deepEqual(affected(files, all), expected))

test('affected courses: every file of the build', () => {
  for (const file of ['package.json', 'package-lock.json', 'vite.config.mjs', 'catalogue.json'])
    assert.deepEqual(affected([file], all), all, file)
})

test('share: the jobs have the same number of pages where that is possible', () => {
  const pages: Record<string, number> = { a: 2, b: 5, c: 3, d: 4 }
  const parts = share(Object.keys(pages), (course) => pages[course], 2)
  assert.deepEqual(parts.map((part) => part.sort().join('')).sort(), ['ab', 'cd']) // 2 + 5 = 3 + 4
})

test('share: no job is empty, also with fewer courses than jobs', () => {
  assert.deepEqual(
    share([], () => 1),
    [],
  )
  assert.deepEqual(
    share(['a', 'b'], () => 1, 4).map((part) => part.length),
    [1, 1],
  )
})

test('share: all courses, each once, in at most four balanced jobs', () => {
  const size = (course: string) => pageIds(course).length
  const parts = share(courses, size)
  assert.equal(parts.length, 4)
  assert.deepEqual(parts.flat().sort(), [...courses].sort())
  const pages = parts.map((part) => part.reduce((sum, course) => sum + size(course), 0))
  // The last course of the fullest job went to the emptiest one, so they differ by one course at most
  assert.ok(Math.max(...pages) - Math.min(...pages) <= Math.max(...courses.map(size)), `${pages}`)
})
