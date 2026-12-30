// What this browser keeps about practice: answers, revision dates, labs used and the running test. Everything can
// be exported to a file and imported again. Nothing is sent anywhere.
import { browserStorage } from './visits.ts'

export interface Attempt {
  lesson: string
  id: string
  ok: boolean
  at: number
  /** Asked by the concept quiz, which also keeps a score of its own */
  quiz?: boolean
}
export interface Practice {
  v: 1
  /** The latest answers, oldest first */
  log: Attempt[]
  /** Questions answered right at least once */
  solved: string[]
  /** Questions to revise: how far along the intervals each is, and when it is due */
  due: Record<string, { step: number; at: number }>
  /** Lessons whose lab was operated */
  labs: string[]
}
export interface TestItem {
  id: string
  /** Drawn values of a numeric problem */
  values?: Record<string, number>
  /** Order in which the options or steps are shown */
  order?: number[]
  response?: string | number[]
}
export interface TestRun {
  v: 1
  started: number
  minutes: number
  items: TestItem[]
  submitted?: number
}

export const DAY = 24 * 60 * 60 * 1000
/** Days until a question comes back, after a wrong answer and after each right one that follows. */
export const INTERVALS = [1, 3, 7, 14, 30]
const LOG_LIMIT = 2000
const MAX_TEXT = 200

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>
type Reader = Pick<Storage, 'getItem'>
type Writer = Pick<Storage, 'getItem' | 'setItem'>

export const practiceKey = (course: string) => `rlab.${course}.practice.v1`
export const testKey = (course: string) => `rlab.${course}.test.v1`
/** The event that tells open pages that something stored has changed. */
export const CHANGED = 'rlab-progress'

const announce = () => globalThis.window?.dispatchEvent(new Event(CHANGED))

// Checks of stored and imported data

type Check = (value: unknown) => boolean
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const isNumber: Check = (v) => typeof v === 'number' && Number.isFinite(v)
const isName: Check = (v) => typeof v === 'string' && /^[\w-]{1,80}$/.test(v)
const listOf =
  (check: Check): Check =>
  (v) =>
    Array.isArray(v) && v.every(check)
const mapOf =
  (check: Check): Check =>
  (v) =>
    isObject(v) && Object.entries(v).every(([name, value]) => isName(name) && check(value))

const isAttempt: Check = (v) =>
  isObject(v) && isName(v.lesson) && isName(v.id) && typeof v.ok === 'boolean' && isNumber(v.at)
const isDue: Check = (v) => isObject(v) && INTERVALS.some((_, step) => step === v.step) && isNumber(v.at)
const isPractice: Check = (v) =>
  isObject(v) &&
  v.v === 1 &&
  listOf(isAttempt)(v.log) &&
  listOf(isName)(v.solved) &&
  mapOf(isDue)(v.due) &&
  listOf(isName)(v.labs)
const isItem: Check = (v) =>
  isObject(v) &&
  isName(v.id) &&
  (v.values === undefined || mapOf(isNumber)(v.values)) &&
  (v.order === undefined || listOf(isNumber)(v.order)) &&
  (v.response === undefined ||
    (typeof v.response === 'string' && v.response.length <= MAX_TEXT) ||
    listOf(isNumber)(v.response))
const isTest: Check = (v) =>
  isObject(v) &&
  v.v === 1 &&
  isNumber(v.started) &&
  isNumber(v.minutes) &&
  listOf(isItem)(v.items) &&
  (v.submitted === undefined || isNumber(v.submitted))
const isScores: Check = mapOf(listOf(isNumber))
const isVisit: Check = (v) => isObject(v) && listOf(isName)(v.opened) && isName(v.last) && isNumber(v.at)

/** The keys that make up a student's progress, with the check of what each may hold. */
const KINDS: [RegExp, Check][] = [
  [/^rlab\.(?:[a-z0-9-]+\.)?progress\.v1$/, isScores],
  [/^rlab\.[a-z0-9-]+\.visits\.v1$/, isVisit],
  [/^rlab\.[a-z0-9-]+\.practice\.v1$/, isPractice],
  [/^rlab\.[a-z0-9-]+\.test\.v1$/, isTest],
]
const checkFor = (key: string): Check | undefined => KINDS.find(([pattern]) => pattern.test(key))?.[1]

function parsed(storage: Reader | undefined, key: string): unknown {
  try {
    return JSON.parse(storage?.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(storage: Writer | undefined, key: string, value: unknown) {
  try {
    storage?.setItem(key, JSON.stringify(value))
  } catch {
    // storage is full or forbidden: the page works without the record
  }
  announce()
}

// Practice

const empty = (): Practice => ({ v: 1, log: [], solved: [], due: {}, labs: [] })

export function readPractice(course: string, storage: Reader | undefined = browserStorage()): Practice {
  const stored = parsed(storage, practiceKey(course))
  return isPractice(stored) ? (stored as Practice) : empty()
}

/**
 * Records one marked answer. A wrong one is due again a day later. A right one given when the question is due moves
 * it on to the next interval; given earlier, it changes no date.
 */
export function recordAnswer(
  course: string,
  { lesson, id, ok, quiz }: Omit<Attempt, 'at'>,
  storage: Writer | undefined = browserStorage(),
  now = Date.now(),
): void {
  const practice = readPractice(course, storage)
  practice.log = [...practice.log, { lesson, id, ok, at: now, ...(quiz && { quiz }) }].slice(-LOG_LIMIT)
  if (ok && !practice.solved.includes(id)) practice.solved.push(id)
  const due = practice.due[id]
  if (!ok) practice.due[id] = { step: 0, at: now + INTERVALS[0] * DAY }
  else if (due && now >= due.at) {
    const step = Math.min(due.step + 1, INTERVALS.length - 1)
    practice.due[id] = { step, at: now + INTERVALS[step] * DAY }
  }
  write(storage, practiceKey(course), practice)
}

export function recordLab(
  course: string,
  lesson: string,
  storage: Writer | undefined = browserStorage(),
): void {
  const practice = readPractice(course, storage)
  if (practice.labs.includes(lesson)) return
  practice.labs.push(lesson)
  write(storage, practiceKey(course), practice)
}

/** The questions due now, the longest waiting first, and when the next of the others is due. */
export function dueQuestions(practice: Practice, ids: string[], now = Date.now()) {
  const scheduled = ids
    .filter((id) => practice.due[id])
    .sort((a, b) => practice.due[a].at - practice.due[b].at)
  const next = scheduled.find((id) => practice.due[id].at > now)
  return {
    due: scheduled.filter((id) => practice.due[id].at <= now),
    next: next === undefined ? undefined : practice.due[next].at,
  }
}

/** Share (0–100) of the right answers among the last ten on a lesson, or null when there are none. */
export function lessonMastery(practice: Practice, lesson: string): number | null {
  const last = practice.log.filter((a) => a.lesson === lesson).slice(-10)
  return last.length ? Math.round((100 * last.filter((a) => a.ok).length) / last.length) : null
}

// The running test

export function readTest(course: string, storage: Reader | undefined = browserStorage()): TestRun | null {
  const stored = parsed(storage, testKey(course))
  return isTest(stored) ? (stored as TestRun) : null
}

export function saveTest(course: string, run: TestRun, storage: Writer | undefined = browserStorage()): void {
  // A longer text would make the whole stored test unreadable
  const items = run.items.map((item) =>
    typeof item.response === 'string' ? { ...item, response: item.response.slice(0, MAX_TEXT) } : item,
  )
  write(storage, testKey(course), { ...run, items })
}

export function dropTest(course: string, storage: Store | undefined = browserStorage()): void {
  storage?.removeItem(testKey(course))
  announce()
}

// Export and import

const APP = 'research-and-learn'

function progressKeys(storage: Store): string[] {
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i)!)
  return keys.filter((key) => checkFor(key)).sort()
}

/** Everything stored about progress, as the text of a file. */
export function exportProgress(storage: Store | undefined = browserStorage(), now = Date.now()): string {
  const data: Record<string, unknown> = {}
  for (const key of storage ? progressKeys(storage) : []) {
    const value = parsed(storage, key)
    if (checkFor(key)!(value)) data[key] = value
  }
  return JSON.stringify({ app: APP, v: 1, exported: new Date(now).toISOString(), data }, null, 2)
}

export type ImportFile = { data: Record<string, unknown> } | { error: string }

/** Checks a file completely before anything is changed. */
export function readExport(text: string): ImportFile {
  let file: unknown
  try {
    file = JSON.parse(text)
  } catch {
    return { error: 'This file is damaged or is not a progress file.' }
  }
  if (!isObject(file) || file.app !== APP || !isNumber(file.v))
    return { error: 'This is not a progress file of Research & Learn.' }
  if (file.v !== 1) return { error: 'This file was made by a newer version of the app. Nothing was changed.' }
  const data = file.data
  if (!isObject(data) || !Object.entries(data).every(([key, value]) => checkFor(key)?.(value)))
    return { error: 'This progress file is damaged. Nothing was changed.' }
  return { data }
}

/** Replaces the stored progress by that of a checked file. On failure the old progress is put back. */
export function importProgress(
  data: Record<string, unknown>,
  storage: Store | undefined = browserStorage(),
): boolean {
  if (!storage) return false
  const before = progressKeys(storage).map((key) => [key, storage.getItem(key)!] as const)
  const clear = () => progressKeys(storage).forEach((key) => storage.removeItem(key))
  try {
    clear()
    for (const [key, value] of Object.entries(data))
      if (checkFor(key)?.(value)) storage.setItem(key, JSON.stringify(value))
  } catch {
    clear()
    for (const [key, value] of before) storage.setItem(key, value)
    return false
  } finally {
    announce()
  }
  return true
}
