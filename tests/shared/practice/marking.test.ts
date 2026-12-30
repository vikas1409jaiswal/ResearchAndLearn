// Spec 09, requirements 2 to 6: drawing values and marking the four question types
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  draw,
  mark,
  markNumeric,
  score,
  scrambled,
  shuffled,
  unanswered,
} from '../../../shared/src/practice/marking.ts'
import type { ChoiceQuestion, NumericProblem, OrderQuestion } from '../../../shared/src/practice/types.ts'
import { near } from '../../support/near.ts'

/** A force of 1000 N times x, with the mistake of a missed factor of 2. */
const force: NumericProblem = {
  kind: 'numeric',
  id: 'n',
  lesson: '01',
  marks: 2,
  ranges: { x: [1, 2, 0.5] },
  text: () => '',
  answer: (v) => v.x,
  unit: 'kN',
  solution: () => [],
  mistakes: [{ answer: (v) => v.x / 2, hint: 'half' }],
}
const choice = (kind: 'single' | 'multi', a: number[], marks: 1 | 2): ChoiceQuestion => ({
  kind,
  id: kind,
  lesson: '01',
  marks,
  q: '',
  o: ['a', 'b', 'c', 'd'],
  a,
  why: '',
})
const proof: OrderQuestion = {
  kind: 'order',
  id: 'o',
  lesson: '01',
  marks: 2,
  q: '',
  steps: ['1', '2', '3'],
  why: '',
}

/** Repeats the listed numbers for ever, in place of Math.random. */
function from(...numbers: number[]) {
  let i = 0
  return () => numbers[i++ % numbers.length]
}

test('1.5 kN and 1500 N are both right', () => {
  assert.deepEqual(markNumeric(force, { x: 1.5 }, '1.5 kN'), { correct: true })
  assert.deepEqual(markNumeric(force, { x: 1.5 }, '1500 N'), { correct: true })
})

test('the tolerance is 2 % unless stated', () => {
  const right = (p: NumericProblem, text: string) => {
    const verdict = markNumeric(p, { x: 1 }, text)
    return 'correct' in verdict && verdict.correct
  }
  assert.ok(right(force, '1019 N'))
  assert.ok(right(force, '981 N'))
  assert.ok(!right(force, '1021 N'))
  assert.ok(!right(force, '979 N'))
  assert.ok(right({ ...force, tolerance: 0.1 }, '1099 N'))
  assert.ok(!right({ ...force, tolerance: 0.001 }, '1019 N'))
})

test('for a temperature in °C the tolerance is a share of the °C value', () => {
  const t: NumericProblem = { ...force, unit: '°C', answer: () => 40, mistakes: [] }
  // 2 % of 40 °C is 0.8 K
  assert.deepEqual(markNumeric(t, {}, '40.7 °C'), { correct: true })
  assert.deepEqual(markNumeric(t, {}, '313.15 K'), { correct: true })
  assert.deepEqual(markNumeric(t, {}, '41 °C'), { correct: false })
})

test('a wrong answer that matches a known mistake shows its hint', () => {
  assert.deepEqual(markNumeric(force, { x: 1.5 }, '750 N'), { correct: false, hint: 'half' })
  assert.deepEqual(markNumeric(force, { x: 1.5 }, '3 kN'), { correct: false })
})

test('a wrong or missing unit is not marked', () => {
  assert.deepEqual(markNumeric(force, { x: 1.5 }, '1.5 kJ'), { problem: 'dimension' })
  assert.deepEqual(markNumeric(force, { x: 1.5 }, '1.5'), { problem: 'unit-missing' })
})

test('several choices are right only when exactly the right set is chosen', () => {
  const q = choice('multi', [0, 2], 2)
  assert.deepEqual(mark(q, [0, 2]), { correct: true })
  assert.deepEqual(mark(q, [2, 0]), { correct: true })
  for (const given of [[0], [2], [0, 1, 2], [1, 3], [0, 1], []])
    assert.deepEqual(mark(q, given), { correct: false }, `${given}`)
})

test('a single choice and a step order', () => {
  assert.deepEqual(mark(choice('single', [1], 1), [1]), { correct: true })
  assert.deepEqual(mark(choice('single', [1], 1), [0]), { correct: false })
  assert.deepEqual(mark(proof, [0, 1, 2]), { correct: true })
  for (const given of [[1, 0, 2], [0, 2, 1], [2, 1, 0], [0, 1], []])
    assert.deepEqual(mark(proof, given), { correct: false }, `${given}`)
})

test('GATE marking: only a wrong single choice loses a third, no part marks, unanswered 0', () => {
  near(score(choice('single', [1], 1), [1]), 1)
  near(score(choice('single', [1], 1), [0]), -1 / 3)
  near(score(choice('single', [1], 2), [0]), -2 / 3)
  near(score(choice('multi', [0, 2], 2), [0, 2]), 2)
  near(score(choice('multi', [0, 2], 2), [0]), 0)
  near(score(proof, [0, 1, 2]), 2)
  near(score(proof, [1, 0, 2]), 0)
  near(score(force, '1500 N', { x: 1.5 }), 2)
  near(score(force, '750 N', { x: 1.5 }), 0)
  near(score(force, '1500', { x: 1.5 }), 0)
  for (const q of [choice('single', [1], 2), choice('multi', [0], 2), proof, force])
    for (const response of [undefined, '', []]) near(score(q, response, { x: 1 }), 0)
  assert.ok(unanswered(undefined) && unanswered('') && unanswered([]))
  assert.ok(!unanswered([0]) && !unanswered('1 N'))
})

test('drawn values are on the steps of their ranges, both ends included', () => {
  const p: NumericProblem = { ...force, ranges: { a: [0.03, 0.06, 0.005], b: [-10, 5, 1] } }
  assert.deepEqual(
    draw(p, () => 0),
    { a: 0.03, b: -10 },
  )
  assert.deepEqual(
    draw(p, () => 0.999999999),
    { a: 0.06, b: 5 },
  )
  // Seven values of a: the middle one is 0.045. Sixteen of b: number 8 is -2
  assert.deepEqual(draw(p, from(0.5)), { a: 0.045, b: -2 })
})

test('a shuffle keeps every item, and steps are never dealt already in order', () => {
  for (const r of [0, 0.3, 0.7, 0.999999]) {
    for (const n of [1, 2, 3, 5]) {
      const all = Array.from({ length: n }, (_, i) => i)
      assert.deepEqual([...shuffled(n, () => r)].sort(), all)
      const order = scrambled(n, () => r)
      assert.deepEqual([...order].sort(), all)
      if (n > 1) assert.notDeepEqual(order, all, `n=${n}, r=${r}`)
    }
  }
})
