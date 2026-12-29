// Spec 04: the number of a lesson is its place in the course
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type Group, lessonNumbers, numberedTitle } from '../../shared/src/course.ts'

const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · First',
    pages: [
      { id: '07', title: 'Fins' },
      { id: '02b', title: '8255 PPI' },
    ],
  },
  {
    name: 'B · Second',
    pages: [
      { id: 'progress', title: 'Progress & skills' },
      { id: '01', title: 'Walls' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '05', title: 'Concept quiz' }] },
]

test('lessons count from 1 across groups; the overview, quiz and progress pages have no number', () => {
  assert.deepEqual(
    [...lessonNumbers(groups)],
    [
      ['07', 1],
      ['02b', 2],
      ['01', 3],
    ],
  )
  assert.equal(lessonNumbers([]).size, 0)
})

test('a page put in between moves the numbers after it', () => {
  const longer = structuredClone(groups)
  longer[1].pages.splice(1, 0, { id: '20', title: 'New' })
  const numbers = lessonNumbers(longer)
  assert.deepEqual(
    ['07', '20', '02b', '01'].map((id) => numbers.get(id)),
    [1, 2, 3, 4],
  )
})

test('a title shows the number of its page, if it has one', () => {
  const titles = groups.flatMap((g) => g.pages).map((page) => numberedTitle(page, lessonNumbers(groups)))
  assert.deepEqual(titles, [
    'Overview & roadmap',
    '1 · Fins',
    '2 · 8255 PPI',
    'Progress & skills',
    '3 · Walls',
    'Concept quiz',
  ])
})
