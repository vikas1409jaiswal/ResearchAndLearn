// Where the student was, kept in this browser only: the lessons opened in each course and the last one.
import { lessonMastery, readPractice } from './progress.ts'

export interface Visit {
  opened: string[]
  last: string
  /** When the last lesson was opened, in milliseconds */
  at: number
}
type Reader = Pick<Storage, 'getItem'>
type Writer = Pick<Storage, 'getItem' | 'setItem'>

const key = (course: string) => `rlab.${course}.visits.v1`

/** The stored value, or nothing when it is missing, broken or cannot be read. */
function stored(storage: Reader | undefined, name: string): unknown {
  try {
    return JSON.parse(storage?.getItem(name) ?? 'null')
  } catch {
    return null
  }
}

/** The browser's storage; absent where the browser forbids it. */
export function browserStorage(): Storage | undefined {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

export function readVisit(course: string, storage: Reader | undefined = browserStorage()): Visit | null {
  const v = stored(storage, key(course)) as Partial<Visit> | null
  if (!v || !Array.isArray(v.opened) || typeof v.last !== 'string') return null
  return { opened: v.opened.filter((id) => typeof id === 'string'), last: v.last, at: Number(v.at) || 0 }
}

export function recordVisit(
  course: string,
  id: string,
  storage: Writer | undefined = browserStorage(),
  now = Date.now(),
): void {
  const opened = readVisit(course, storage)?.opened ?? []
  const visit: Visit = { opened: opened.includes(id) ? opened : [...opened, id], last: id, at: now }
  try {
    storage?.setItem(key(course), JSON.stringify(visit))
  } catch {
    // storage is full or forbidden: the page works without the record
  }
}

/** Robotics keeps the scores of its challenges under a key of its own. */
const QUIZ_KEYS: Record<string, string[]> = { 'robotics-lab': ['rlab.progress.v1'] }

/** For each lesson practised, the share of right answers among its last ten. */
function practised(course: string, storage: Reader | undefined): number[] {
  const practice = readPractice(course, storage)
  // Quiz answers are already counted in the quiz's own scores
  const own = { ...practice, log: practice.log.filter((a) => !a.quiz) }
  return [...new Set(own.log.map((a) => a.lesson))].map((lesson) => lessonMastery(own, lesson)!)
}

/**
 * Mean over the quiz topics (last five scores of each) and the lessons practised, or null when nothing was
 * answered.
 */
export function quizMastery(course: string, storage: Reader | undefined = browserStorage()): number | null {
  const topics = [`rlab.${course}.progress.v1`, ...(QUIZ_KEYS[course] ?? [])].flatMap((name) => {
    const store = stored(storage, name)
    return store && typeof store === 'object' ? Object.values(store) : []
  })
  const means = topics.flatMap((scores) => {
    const last = (Array.isArray(scores) ? scores : []).filter(Number.isFinite).slice(-5) as number[]
    return last.length ? [last.reduce((a, b) => a + b, 0) / last.length] : []
  })
  means.push(...practised(course, storage))
  return means.length ? Math.round(means.reduce((a, b) => a + b, 0) / means.length) : null
}
