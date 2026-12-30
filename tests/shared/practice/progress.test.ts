// Spec 09, requirements 7 to 11: the running test, revision, progress per lesson, export and import
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DAY,
  dropTest,
  dueQuestions,
  exportProgress,
  importProgress,
  lessonMastery,
  practiceKey,
  readExport,
  readPractice,
  readTest,
  recordAnswer,
  recordLab,
  saveTest,
  testKey,
  type TestRun,
} from '../../../shared/src/progress.ts'
import { quizMastery, recordVisit } from '../../../shared/src/visits.ts'

const C = 'heat-transfer'
const T0 = 1_000_000_000_000

/** A stand-in for the browser's storage. */
function storage(start: Record<string, string> = {}) {
  const kept = new Map(Object.entries(start))
  return {
    kept,
    get length() {
      return kept.size
    },
    key: (i: number) => [...kept.keys()][i] ?? null,
    getItem: (name: string) => kept.get(name) ?? null,
    setItem: (name: string, value: string) => void kept.set(name, value),
    removeItem: (name: string) => void kept.delete(name),
  }
}
type Stub = ReturnType<typeof storage>

const answer = (s: Stub, ok: boolean, at: number, id = 'q1', lesson = '01') =>
  recordAnswer(C, { lesson, id, ok }, s, at)
const dueAt = (s: Stub, id = 'q1') => readPractice(C, s).due[id]?.at

test('a wrong answer is due a day later, then after 3, 7, 14 and 30 days', () => {
  const s = storage()
  answer(s, false, T0)
  assert.equal(dueAt(s), T0 + DAY)
  assert.equal(DAY, 86_400_000)
  let now = T0 + DAY
  for (const days of [3, 7, 14, 30, 30]) {
    answer(s, true, now)
    assert.equal(dueAt(s), now + days * DAY, `${days} days`)
    now = dueAt(s)!
  }
})

test('a right answer given before the question is due changes no date; a wrong one starts again', () => {
  const s = storage()
  answer(s, false, T0)
  answer(s, true, T0 + DAY - 1)
  assert.equal(dueAt(s), T0 + DAY)
  answer(s, true, T0 + 2 * DAY) // late: moves on from the day it was given
  assert.equal(dueAt(s), T0 + 5 * DAY)
  answer(s, false, T0 + 3 * DAY)
  assert.equal(dueAt(s), T0 + 4 * DAY)
  answer(s, true, T0 + 4 * DAY)
  assert.equal(dueAt(s), T0 + 7 * DAY)
})

test('a question never answered wrong is not scheduled for revision', () => {
  const s = storage()
  answer(s, true, T0)
  answer(s, true, T0 + 100 * DAY)
  assert.equal(dueAt(s), undefined)
})

test('the revision page gets the due questions, oldest first, and the next date', () => {
  const s = storage()
  answer(s, false, T0 + 2 * DAY, 'b')
  answer(s, false, T0, 'a')
  answer(s, false, T0 + 10 * DAY, 'c')
  answer(s, false, T0 + 20 * DAY, 'd')
  const ids = ['a', 'b', 'c', 'd', 'never']
  const practice = readPractice(C, s)
  assert.deepEqual(dueQuestions(practice, ids, T0 + 5 * DAY), { due: ['a', 'b'], next: T0 + 11 * DAY })
  assert.deepEqual(dueQuestions(practice, ids, T0), { due: [], next: T0 + DAY })
  assert.deepEqual(dueQuestions(practice, ids, T0 + 99 * DAY), { due: ['a', 'b', 'c', 'd'], next: undefined })
  assert.deepEqual(dueQuestions(practice, ['never'], T0), { due: [], next: undefined })
})

test('problems solved counts different problems; mastery is the last ten answers of the lesson', () => {
  const s = storage()
  assert.equal(lessonMastery(readPractice(C, s), '01'), null)
  for (let i = 0; i < 5; i++) answer(s, false, T0 + i, 'q1')
  for (let i = 0; i < 8; i++) answer(s, true, T0 + 10 + i, 'q2')
  answer(s, true, T0 + 20, 'other', '02')
  const practice = readPractice(C, s)
  // Last ten on lesson 01: two wrong and eight right
  assert.equal(lessonMastery(practice, '01'), 80)
  assert.equal(lessonMastery(practice, '02'), 100)
  assert.equal(lessonMastery(practice, '03'), null)
  assert.deepEqual([...practice.solved].sort(), ['other', 'q2'])
})

test('a lab used is recorded once', () => {
  const s = storage()
  recordLab(C, '07', s)
  recordLab(C, '07', s)
  recordLab(C, '02', s)
  assert.deepEqual(readPractice(C, s).labs, ['07', '02'])
})

test('broken or forbidden storage never breaks a page', () => {
  const empty = { v: 1, log: [], solved: [], due: {}, labs: [] }
  for (const text of ['{', 'null', '7', '[]', '{}', '{"v":2}', '{"v":1,"log":[1]}']) {
    const s = storage({ [practiceKey(C)]: text, [testKey(C)]: text })
    assert.deepEqual(readPractice(C, s), empty, text)
    assert.equal(readTest(C, s), null, text)
    answer(s, true, T0)
    assert.equal(readPractice(C, s).log.length, 1, text)
  }
  const refuse = (): never => {
    throw new Error('forbidden')
  }
  const forbidden = { getItem: refuse, setItem: refuse }
  assert.deepEqual(readPractice(C, forbidden), empty)
  assert.equal(readTest(C, forbidden), null)
  assert.doesNotThrow(() => recordAnswer(C, { lesson: '01', id: 'q1', ok: true }, forbidden, T0))
  assert.doesNotThrow(() => recordLab(C, '01', forbidden))
})

const run: TestRun = {
  v: 1,
  started: T0,
  minutes: 20,
  items: [
    { id: 'n-wall-flux', values: { L1: 20 }, response: '18 W/m²' },
    { id: 'm-wall', order: [1, 0, 2, 3], response: [0, 1] },
  ],
}

test('a running test is kept with its answers, one per course, until abandoned', () => {
  const s = storage()
  saveTest(C, run, s)
  saveTest('thermodynamics', { ...run, minutes: 5 }, s)
  assert.deepEqual(readTest(C, s), run)
  saveTest(C, { ...run, minutes: 7 }, s)
  assert.equal(readTest(C, s)?.minutes, 7)
  dropTest(C, s)
  assert.equal(readTest(C, s), null)
  assert.equal(readTest('thermodynamics', s)?.minutes, 5)
})

test('a running test survives a very long typed answer', () => {
  const s = storage()
  const long = { ...run, items: [{ id: 'n-wall-flux', response: '1'.repeat(201) }] }
  saveTest(C, long, s)
  assert.notEqual(readTest(C, s), null, 'the whole test is lost after an answer of 201 characters')
})

/** Some progress of every kind, and a setting that is not progress. */
function filled() {
  const s = storage({
    'rlab.heat-transfer.progress.v1': '{"cond":[100,60]}',
    'rlab.progress.v1': '{"ik":[80]}',
    'other.setting': 'dark',
  })
  answer(s, false, T0)
  recordLab(C, '07', s)
  recordVisit(C, '07', s, T0)
  saveTest(C, run, s)
  return s
}
const PROGRESS = [
  'rlab.heat-transfer.practice.v1',
  'rlab.heat-transfer.progress.v1',
  'rlab.heat-transfer.test.v1',
  'rlab.heat-transfer.visits.v1',
  'rlab.progress.v1',
]
const values = (s: Stub) => PROGRESS.map((key) => JSON.parse(s.kept.get(key) ?? 'null'))

test('export followed by import restores the same progress and replaces what is stored', () => {
  const from = filled()
  const file = exportProgress(from, T0)
  const to = storage({ 'rlab.thermodynamics.progress.v1': '{"a":[1]}', 'other.setting': 'light' })
  const read = readExport(file)
  assert.ok('data' in read, JSON.stringify(read))
  assert.deepEqual(Object.keys(read.data).sort(), PROGRESS)
  assert.equal(importProgress(read.data, to), true)
  assert.deepEqual(values(to), values(from))
  assert.equal(to.kept.has('rlab.thermodynamics.progress.v1'), false)
  assert.equal(to.kept.get('other.setting'), 'light')
})

test('a file that is not an export, is damaged or is too new is refused with a message', () => {
  const good = JSON.parse(exportProgress(filled(), T0))
  const withData = (data: unknown) => JSON.stringify({ ...good, data })
  const bad = [
    '',
    'hello',
    exportProgress(filled(), T0).slice(0, -20),
    'null',
    '[]',
    '{}',
    JSON.stringify({ ...good, app: 'another' }),
    JSON.stringify({ ...good, v: 2 }),
    JSON.stringify({ ...good, v: '1' }),
    withData(undefined),
    withData([]),
    withData({ 'other.setting': 'x' }),
    withData({ 'rlab.heat-transfer.progress.v1': { cond: ['100'] } }),
    withData({ 'rlab.heat-transfer.visits.v1': { opened: ['<img src=x>'], last: '07', at: 1 } }),
    withData({ 'rlab.heat-transfer.practice.v1': { v: 1, log: [], solved: [], due: {} } }),
    withData({ 'rlab.heat-transfer.test.v1': { v: 1, started: 1, minutes: 'x', items: [] } }),
    withData({ ...good.data, 'rlab.x.practice.v1': 7 }),
  ]
  for (const text of bad) {
    const read = readExport(text)
    assert.ok('error' in read && read.error.length > 0, text.slice(0, 120))
  }
  const newer = readExport(JSON.stringify({ ...good, v: 2 }))
  assert.ok('error' in newer && /newer/i.test(newer.error))
})

test('when the import cannot be stored, the old progress stays', () => {
  const s = filled()
  const before = new Map(s.kept)
  let writes = 0
  const full = {
    ...s,
    get length() {
      return s.kept.size
    },
    setItem: (name: string, value: string) => {
      if (++writes === 2) throw new Error('quota')
      s.kept.set(name, value)
    },
  }
  const read = readExport(exportProgress(filled(), T0 + 1))
  assert.ok('data' in read)
  assert.equal(importProgress(read.data, full), false)
  assert.deepEqual([...s.kept].sort(), [...before].sort())
})

test('the home page mastery counts old quiz scores and new answers, and old scores are kept', () => {
  const key = 'rlab.heat-transfer.progress.v1'
  const old = '{"cond":[80]}'
  const s = storage({ [key]: old })
  assert.equal(quizMastery(C, s), 80)
  answer(s, true, T0, 'q1')
  answer(s, false, T0 + 1, 'q2')
  assert.equal(s.kept.get(key), old)
  const both = quizMastery(C, s)!
  assert.ok(both > 50 && both < 80, `${both} lies between the new 50 and the old 80`)
  s.removeItem(key)
  assert.equal(quizMastery(C, s), 50)
})

test('an import whose revision step is not one of the intervals is refused', () => {
  for (const step of [-10, 2.5, 5]) {
    const practice = { v: 1, log: [], solved: [], due: { q01: { step, at: 0 } }, labs: [] }
    const file = { app: 'research-and-learn', v: 1, data: { 'rlab.heat-transfer.practice.v1': practice } }
    assert.ok('error' in readExport(JSON.stringify(file)), String(step))
  }
})
