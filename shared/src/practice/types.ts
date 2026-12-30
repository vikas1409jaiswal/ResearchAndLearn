/** The values drawn for a numeric problem, by name. */
export type Values = Record<string, number>

interface Base {
  /** Permanent name, unique in the course: scores and revision dates are stored under it */
  id: string
  /** Page id of the lesson it practises */
  lesson: string
  marks: 1 | 2
}

export interface NumericProblem extends Base {
  kind: 'numeric'
  /** [smallest, largest, step] of each value */
  ranges: Record<string, [number, number, number]>
  /** The statement with the drawn values, as lesson text */
  text: (v: Values) => string
  /** The right answer, in `unit` */
  answer: (v: Values) => number
  /** '' for a dimensionless answer */
  unit: string
  /** The answer is a difference of temperatures, so °C and K mean the same */
  difference?: boolean
  /** Share of the answer by which the typed one may differ; 0.02 when not given */
  tolerance?: number
  solution: (v: Values) => string[]
  /** Answers that come from a known mistake, each with the hint it earns */
  mistakes?: { answer: (v: Values) => number; hint: string }[]
}

export interface ChoiceQuestion extends Base {
  /** `single` has one right option, `multi` needs exactly the set in `a` */
  kind: 'single' | 'multi'
  q: string
  o: string[]
  a: number[]
  why: string
}

export interface OrderQuestion extends Base {
  kind: 'order'
  q: string
  /** In the right order */
  steps: string[]
  why: string
}

export type Question = NumericProblem | ChoiceQuestion | OrderQuestion

/** What the student gave: the typed text, the chosen options, or the steps in their order. */
export type Response = string | number[]
