// Spec 08, requirements 4 and 5: what this browser keeps about where the student was
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { browserStorage, quizMastery, readVisit, recordVisit } from '../../shared/src/visits.ts'

/** A stand-in for the browser's storage. */
function storage(start: Record<string, string> = {}) {
  const kept = new Map(Object.entries(start))
  return {
    kept,
    getItem: (name: string) => kept.get(name) ?? null,
    setItem: (name: string, value: string) => void kept.set(name, value),
  }
}
const forbidden = {
  getItem: (): string => {
    throw new Error('forbidden')
  },
  setItem: (): void => {
    throw new Error('forbidden')
  },
}
const VISITS = 'rlab.heat-transfer.visits.v1'
const SCORES = 'rlab.heat-transfer.progress.v1'

test('a course that was never opened has no visit', () => {
  assert.equal(readVisit('heat-transfer', storage()), null)
})

test('opened lessons are counted once each, and the last one is kept', () => {
  const s = storage()
  recordVisit('heat-transfer', '01', s, 100)
  recordVisit('heat-transfer', '07', s, 200)
  assert.deepEqual(readVisit('heat-transfer', s), { opened: ['01', '07'], last: '07', at: 200 })
  recordVisit('heat-transfer', '01', s, 300)
  assert.deepEqual(readVisit('heat-transfer', s), { opened: ['01', '07'], last: '01', at: 300 })
})

test('each course keeps its own record', () => {
  const s = storage()
  recordVisit('heat-transfer', '07', s, 1)
  recordVisit('thermodynamics', '03', s, 2)
  assert.deepEqual(readVisit('heat-transfer', s)?.opened, ['07'])
  assert.deepEqual(readVisit('thermodynamics', s)?.opened, ['03'])
})

const broken = [
  '',
  '{',
  'null',
  '7',
  '"07"',
  '[]',
  '{}',
  '{"opened":"07","last":"07"}',
  '{"opened":["07"]}',
  '{"opened":["07"],"last":7}',
]
test('broken stored data reads as nothing, and the next visit replaces it', () => {
  for (const text of broken) {
    const s = storage({ [VISITS]: text })
    assert.equal(readVisit('heat-transfer', s), null, text)
    recordVisit('heat-transfer', '02', s, 5)
    assert.deepEqual(readVisit('heat-transfer', s), { opened: ['02'], last: '02', at: 5 }, text)
  }
})

test('entries that are not page ids are not counted', () => {
  const s = storage({ [VISITS]: '{"opened":["07",3,null],"last":"07"}' })
  assert.deepEqual(readVisit('heat-transfer', s)?.opened, ['07'])
})

test('storage that refuses, or is absent, does not break a page', () => {
  assert.equal(readVisit('heat-transfer', forbidden), null)
  assert.equal(quizMastery('heat-transfer', forbidden), null)
  assert.doesNotThrow(() => recordVisit('heat-transfer', '07', forbidden, 1))
})

test('a browser that forbids its storage has none', () => {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('SecurityError')
    },
  })
  try {
    assert.equal(browserStorage(), undefined)
    assert.equal(readVisit('heat-transfer'), null)
    assert.equal(quizMastery('heat-transfer'), null)
    assert.doesNotThrow(() => recordVisit('heat-transfer', '07'))
  } finally {
    if (before) Object.defineProperty(globalThis, 'localStorage', before)
    else delete (globalThis as { localStorage?: unknown }).localStorage
  }
})

test('mastery is null when no quiz was taken or the scores are broken', () => {
  assert.equal(quizMastery('heat-transfer', storage()), null)
  for (const text of ['{', 'null', '7', '{}', '{"fins":[]}', '{"fins":"100"}', '{"fins":[null,"x"]}'])
    assert.equal(quizMastery('heat-transfer', storage({ [SCORES]: text })), null, text)
})

test('saved scores are read as they are: the mean of the last five of a topic', () => {
  // Last five of the seven are 0, 100, 100, 100, 60: their sum 360 over 5 is 72
  const text = '{"fins":[100,100,0,100,100,100,60]}'
  const s = storage({ [SCORES]: text })
  assert.equal(quizMastery('heat-transfer', s), 72)
  assert.equal(s.kept.get(SCORES), text)
  assert.equal(s.kept.size, 1)
})

test('a quiz with only wrong answers shows 0, not nothing', () => {
  assert.equal(quizMastery('heat-transfer', storage({ [SCORES]: '{"fins":[0,0]}' })), 0)
})

test('the challenge scores that Robotics saved under its own key count for Robotics only', () => {
  const s = storage({ 'rlab.progress.v1': '{"ik":[80]}' })
  assert.equal(quizMastery('robotics-lab', s), 80)
  assert.equal(quizMastery('heat-transfer', s), null)
})
