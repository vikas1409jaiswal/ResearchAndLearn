import type { TestItem, TestRun } from '../progress.ts'
import { draw, score, scrambled, shuffled } from './marking.ts'
import type { Question } from './types.ts'

export interface TestChoice {
  lessons: string[]
  count: number
  minutes: number
}

/** A new test: `count` questions of the chosen lessons, drawn and put in random order. */
export function makeTest(
  questions: Question[],
  { lessons, count, minutes }: TestChoice,
  now = Date.now(),
  random: () => number = Math.random,
): TestRun {
  const pool = questions.filter((q) => lessons.includes(q.lesson))
  const items = shuffled(pool.length, random)
    .slice(0, count)
    .map((i): TestItem => {
      const q = pool[i]
      if (q.kind === 'numeric') return { id: q.id, values: draw(q, random) }
      if (q.kind === 'order') return { id: q.id, order: scrambled(q.steps.length, random) }
      return { id: q.id, order: shuffled(q.o.length, random) }
    })
  return { v: 1, started: now, minutes, items }
}

/** Milliseconds left; the clock runs whether or not the page is open. */
export const timeLeft = (run: TestRun, now = Date.now()): number =>
  Math.max(0, run.started + run.minutes * 60_000 - now)

/** The questions of a test that the course still has, each with what was drawn and answered. */
export const testQuestions = (run: TestRun, questions: Question[]) =>
  run.items.flatMap((item) => {
    const question = questions.find((q) => q.id === item.id)
    return question ? [{ question, item }] : []
  })

/** Marks scored and the most that could be scored. */
export function testScore(run: TestRun, questions: Question[]) {
  const all = testQuestions(run, questions)
  return {
    scored: all.reduce((sum, { question, item }) => sum + score(question, item.response, item.values), 0),
    total: all.reduce((sum, { question }) => sum + question.marks, 0),
  }
}
