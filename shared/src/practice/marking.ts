import type { NumericProblem, Question, Response, Values } from './types'
import { readAnswer, toSI, type Unreadable } from './units'

export type Verdict =
  | { correct: boolean; hint?: string }
  /** The answer cannot be marked yet */
  | { problem: Unreadable }

/** New values for a numeric problem. `random` returns a number in [0, 1). */
export function draw(problem: NumericProblem, random: () => number = Math.random): Values {
  return Object.fromEntries(
    Object.entries(problem.ranges).map(([name, [min, max, step]]) => {
      const steps = Math.round((max - min) / step)
      const value = min + step * Math.floor(random() * (steps + 1))
      return [name, Number(Math.min(value, max).toPrecision(12))]
    }),
  )
}

/** The order in which options or steps are shown: a shuffle of 0 … n-1. */
export function shuffled(n: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/** Like `shuffled`, but never already in the right order: that would answer a step-order question. */
export function scrambled(n: number, random: () => number = Math.random): number[] {
  const order = shuffled(n, random)
  if (n > 1 && order.every((v, i) => v === i)) order.push(order.shift()!)
  return order
}

export function markNumeric(problem: NumericProblem, values: Values, text: string): Verdict {
  const read = readAnswer(text, problem.unit, problem.difference)
  if ('problem' in read) return read
  const near = (answer: number) => {
    const want = toSI(answer, problem.unit, problem.difference)
    // The tolerance is on the answer as written: 2 % of 40 °C, not of 313 K
    const size = Math.abs(toSI(answer, problem.unit, true))
    return Math.abs(read.value - want) <= (problem.tolerance ?? 0.02) * size + 1e-12
  }
  if (near(problem.answer(values))) return { correct: true }
  const known = problem.mistakes?.find((m) => near(m.answer(values)))
  return { correct: false, ...(known && { hint: known.hint }) }
}

export function mark(question: Question, response: Response, values: Values = {}): Verdict {
  if (question.kind === 'numeric') return markNumeric(question, values, String(response))
  const given = Array.isArray(response) ? response : []
  if (question.kind === 'order')
    return { correct: given.length === question.steps.length && given.every((step, i) => step === i) }
  const chosen = new Set(given)
  return { correct: chosen.size === question.a.length && question.a.every((i) => chosen.has(i)) }
}

/** True when nothing was answered. */
export const unanswered = (response: Response | undefined): boolean => !response?.length

/** Marks as in GATE: a wrong single choice loses a third of its marks, other wrong answers lose nothing. */
export function score(question: Question, response: Response | undefined, values: Values = {}): number {
  if (unanswered(response)) return 0
  const verdict = mark(question, response!, values)
  if ('correct' in verdict && verdict.correct) return question.marks
  return question.kind === 'single' ? -question.marks / 3 : 0
}
