// Spec 01, requirement 9: a course made with `npm run new` passes the checks and the home page can read it
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { read } from '../support/courses.ts'
import { inTempRepo, oxlint, prettier, runNode } from '../support/run.ts'

// The pattern of card() in vite.config.mjs; the first test fails if the two drift apart
const homePage = /title: '([^']+)',\s*\n\s*subtitle: '([^']*)',\s*\n\s*branch: '([^']*)'/

test('the home page reads courses with the pattern used here', () => {
  assert.ok(read('vite.config.mjs').includes(String(homePage)))
})

const cases = [
  {
    name: 'title and subtitle with an apostrophe',
    args: ["Young's Modulus", "Hooke's law and stiffness", 'Electrical'],
    card: ['Young’s Modulus', 'Hooke’s law and stiffness', 'Electrical'],
  },
  { name: 'title only', args: ['Test Course'], card: ['Test Course', '', 'Mechanical'] },
  {
    name: 'longest title and subtitle',
    args: ['T'.repeat(95), 'S'.repeat(95)],
    card: ['T'.repeat(95), 'S'.repeat(95), 'Mechanical'],
  },
]

for (const { name, args, card } of cases) {
  test(`new course: ${name}`, () => {
    inTempRepo((root) => {
      const made = runNode(root, join(root, 'tools/new-course.cjs'), 'test-course', ...args)
      assert.equal(made.status, 0, made.output)

      const lessons = readFileSync(join(root, 'test-course/src/lessons.ts'), 'utf8')
      assert.deepEqual(lessons.match(homePage)?.slice(1), card)

      const { workspaces } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
      assert.ok(workspaces.includes('test-course'), 'not added to the workspaces')

      const lint = runNode(root, oxlint, 'test-course')
      assert.equal(lint.status, 0, lint.output)
      const format = runNode(root, prettier, '--check', 'test-course/**/*.{ts,tsx,mjs,cjs}')
      assert.equal(format.status, 0, format.output)
    })
  })
}

test('new course: a title or subtitle the home page could not read is refused', () => {
  inTempRepo((root) => {
    const script = join(root, 'tools/new-course.cjs')
    for (const args of [['T'.repeat(96)], ['Title', 'S'.repeat(96)]]) {
      const { status, output } = runNode(root, script, 'test-course', ...args)
      assert.notEqual(status, 0)
      assert.match(output, /at most 95 characters/)
      assert.ok(!existsSync(join(root, 'test-course')), 'left a folder behind')
    }
  })
})
