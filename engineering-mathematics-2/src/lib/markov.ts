// A Markov chain on three states that stands round a triangle.
import { uniform } from './probability.ts'

/** P[i][j] is the probability of going from i to j: stay, step on, or step back. */
export function transition(stay: number, forward: number): number[][] {
  const back = 1 - stay
  const on = back * forward,
    off = back * (1 - forward)
  return [
    [stay, on, off],
    [off, stay, on],
    [on, off, stay],
  ]
}

/** The distribution after one step: π P */
export const after = (pi: number[], P: number[][]): number[] =>
  P[0].map((_, j) => pi.reduce((sum, p, i) => sum + p * P[i][j], 0))

export function distribution(start: number[], P: number[][], steps: number): number[] {
  let pi = start
  for (let k = 0; k < steps; k++) pi = after(pi, P)
  return pi
}

/** One run of the chain from state 0: the states visited at steps 0 to `steps`. */
export function walk(P: number[][], steps: number, seed = 1): number[] {
  const next = uniform(seed)
  const path = [0]
  for (let k = 0; k < steps; k++) {
    const row = P[path[k]]
    let u = next(),
      j = 0
    while (j < row.length - 1 && u >= row[j]) u -= row[j++]
    path.push(j)
  }
  return path
}

/** Share of the steps 0..k that were spent in each state. */
export const visits = (path: number[], k: number): number[] =>
  [0, 1, 2].map((s) => path.slice(0, k + 1).filter((x) => x === s).length / (k + 1))
