// Spec 09, requirements 6 and 7: making a test, its clock and its score
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { makeTest, testQuestions, testScore, timeLeft } from '../../../shared/src/practice/test.ts'
import type { Question } from '../../../shared/src/practice/types.ts'
import { near } from '../../support/near.ts'

const base = { q: '', why: '' }
const questions: Question[] = [
  { ...base, kind: 'single', id: 's', lesson: '01', marks: 1, o: ['a', 'b', 'c'], a: [0] },
  { ...base, kind: 'multi', id: 'm', lesson: '02', marks: 2, o: ['a', 'b', 'c'], a: [0, 1] },
  { ...base, kind: 'order', id: 'o', lesson: '02', marks: 2, steps: ['1', '2', '3'] },
  {
    kind: 'numeric',
    id: 'n',
    lesson: '03',
    marks: 2,
    ranges: { x: [1, 5, 1] },
    text: () => '',
    answer: (v) => v.x,
    unit: 'W',
    solution: () => [],
  },
]

test('a test holds the chosen number of different questions of the chosen lessons', () => {
  const run = makeTest(questions, { lessons: ['02', '03'], count: 2, minutes: 15 }, 1000)
  assert.equal(run.started, 1000)
  assert.equal(run.minutes, 15)
  assert.equal(run.submitted, undefined)
  const ids = run.items.map((item) => item.id)
  assert.equal(new Set(ids).size, 2)
  assert.ok(ids.every((id) => ['m', 'o', 'n'].includes(id)))
  assert.ok(run.items.every((item) => item.response === undefined))
})

test('asking for more questions than there are gives them all, with what each needs drawn', () => {
  const run = makeTest(questions, { lessons: ['01', '02', '03'], count: 100, minutes: 1 }, 0)
  assert.deepEqual(run.items.map((item) => item.id).sort(), ['m', 'n', 'o', 's'])
  const item = (id: string) => run.items.find((i) => i.id === id)!
  assert.ok([1, 2, 3, 4, 5].includes(item('n').values!.x))
  assert.deepEqual([...item('s').order!].sort(), [0, 1, 2])
  assert.deepEqual([...item('o').order!].sort(), [0, 1, 2])
  assert.notDeepEqual(item('o').order, [0, 1, 2])
})

test('the clock runs from the start whether or not the page is open, and stops at 0', () => {
  const run = { v: 1 as const, started: 5000, minutes: 2, items: [] }
  assert.equal(timeLeft(run, 5000), 120_000)
  assert.equal(timeLeft(run, 35_000), 90_000)
  assert.equal(timeLeft(run, 125_000), 0)
  assert.equal(timeLeft(run, 10_000_000), 0)
})

test('the score of a test, with a question the course no longer has left out', () => {
  const run = {
    v: 1 as const,
    started: 0,
    minutes: 1,
    items: [
      { id: 's', response: [2] }, // wrong single: -1/3 of 1
      { id: 'm', response: [1, 0] }, // right: 2 of 2
      { id: 'o' }, // unanswered: 0 of 2
      { id: 'n', values: { x: 3 }, response: '3 W' }, // right: 2 of 2
      { id: 'gone', response: [0] },
    ],
  }
  assert.equal(testQuestions(run, questions).length, 4)
  const { scored, total } = testScore(run, questions)
  near(scored, 4 - 1 / 3)
  assert.equal(total, 7)
})
