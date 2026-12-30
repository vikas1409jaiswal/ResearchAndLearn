import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  after,
  distribution,
  transition,
  visits,
  walk,
} from '../../engineering-mathematics-2/src/lib/markov.ts'
import {
  bayes,
  binomial,
  bins,
  density,
  galton,
  given,
  uniform,
} from '../../engineering-mathematics-2/src/lib/probability.ts'
import { intervals, leastSquares } from '../../engineering-mathematics-2/src/lib/statistics.ts'
import { near } from '../support/near.ts'

test("Bayes' theorem on the screening example", () => {
  const r = bayes({ prior: 0.01, sensitivity: 0.99, specificity: 0.95 })
  near(r.positive, 0.0099 + 0.0495, 1e-12)
  near(r.posterior, 1 / 6, 1e-12)
  near(r.truePositive + r.falseNegative + r.falsePositive + r.trueNegative, 1, 1e-12)
})

test('limiting cases of Bayes: a perfect test, and no possible positive', () => {
  near(bayes({ prior: 0.2, sensitivity: 0.9, specificity: 1 }).posterior, 1, 1e-12)
  near(bayes({ prior: 0, sensitivity: 0.9, specificity: 1 }).posterior, 0)
})

test('bivariate normal: independence gives a product, correlation moves the conditional mean', () => {
  const phi = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)
  near(density({ sx: 1, sy: 1, rho: 0 }, 0.5, -1), phi(0.5) * phi(-1), 1e-12)
  const c = given({ sx: 1, sy: 2, rho: 0.5 }, 1)
  near(c.mean, 1)
  near(c.sd, 2 * Math.sqrt(0.75), 1e-12)
})

test('the seeded generator repeats itself and stays in range', () => {
  const a = uniform(7),
    b = uniform(7)
  for (let i = 0; i < 100; i++) {
    const x = a()
    assert.equal(x, b())
    assert.ok(x >= 0 && x < 1)
  }
})

test('binomial probabilities and the Galton board', () => {
  near(binomial(4, 0.5, 2), 6 / 16, 1e-12)
  near(
    [0, 1, 2, 3, 4].reduce((s, k) => s + binomial(4, 0.3, k), 0),
    1,
    1e-12,
  )
  const count = bins(galton(10, 0.5, 4000), 10)
  near(
    count.reduce((s, c) => s + c, 0),
    4000,
  )
  near(count[5] / 4000, binomial(10, 0.5, 5), 0.03)
  // p = 1: every ball goes right at every pin
  assert.deepEqual(bins(galton(3, 1, 5), 3), [0, 0, 0, 5])
})

test('a 95 % interval covers the mean in about 95 of 100 samples', () => {
  const all = intervals(50, 10, 25, '95', 2000, 3)
  near(all.filter((i) => i.covers).length / 2000, 0.95, 0.02)
  near(all[0].high - all[0].low, (2 * 1.96 * 10) / 5, 1e-9)
})

test('least squares on three points', () => {
  // (0,1), (1,2), (2,2): slope 1/2, intercept 7/6
  const line = leastSquares([
    [0, 1],
    [1, 2],
    [2, 2],
  ])
  near(line.slope, 0.5, 1e-12)
  near(line.intercept, 7 / 6, 1e-12)
})

test('the Markov chain tends to the uniform distribution', () => {
  const P = transition(0.5, 0.8)
  for (const row of P)
    near(
      row.reduce((s, x) => s + x, 0),
      1,
      1e-12,
    )
  near(distribution([1, 0, 0], P, 60), [1 / 3, 1 / 3, 1 / 3], 1e-9)
  near(after([1, 0, 0], P), [0.5, 0.4, 0.1], 1e-12)
  near(visits(walk(P, 6000), 6000), [1 / 3, 1 / 3, 1 / 3], 0.03)
  // stay = 1: it never moves
  assert.deepEqual(walk(transition(1, 0.5), 3), [0, 0, 0, 0])
})
