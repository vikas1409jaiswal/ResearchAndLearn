export interface Failure {
  /** `<course>/<page id>` */
  page: string
  message: string
  /** What was done, and where the controls stood */
  setting: string
}
export interface Listed {
  page: string
  /** Part of the message */
  message: string
}
export interface Known extends Listed {
  /** Number of the course spec that will fix it */
  spec: number
}

/** Failures that a later spec fixes. Remove an entry when the test says that it no longer occurs. */
export const known: Known[] = []

/** Pages that rightly show "n/a", because the quantity does not exist there. */
export const notDefined: (Listed & { why: string })[] = [
  { page: 'analog-electronics/11', message: 'η=n/a', why: 'efficiency without any output' },
  {
    page: 'basic-electrical-circuits/18',
    message: 'THD=n/a',
    why: 'distortion of a wave without a fundamental',
  },
  { page: 'electromagnetics/13', message: 'λg=n/a', why: 'no wave travels below cutoff' },
  { page: 'electromagnetics/13', message: 'ZTE=n/a', why: 'no wave travels below cutoff' },
]

/** Splits failures into new and known ones, and finds known ones that no longer occur on the pages visited. */
export function sortOut<T extends Listed>(failures: Failure[], list: T[], visited: string[]) {
  const matches = (f: Failure, k: Listed) => f.page === k.page && f.message.includes(k.message)
  return {
    unknown: failures.filter((f) => !list.some((k) => matches(f, k))),
    expected: failures.filter((f) => list.some((k) => matches(f, k))),
    gone: list.filter((k) => visited.includes(k.page) && !failures.some((f) => matches(f, k))),
  }
}
