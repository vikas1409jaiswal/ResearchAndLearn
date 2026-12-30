// Spec 11, group A: lab functions with values worked by hand, and the numbers of the lessons computed again.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cylindricalCell, sphericalCell } from '../../engineering-mathematics-1/src/lib/coordinates.ts'
import {
  coefficient,
  FUNCTIONS,
  remainderBound,
  taylor,
} from '../../engineering-mathematics-1/src/lib/series.ts'
import { classify, gradient, onCircle, value } from '../../engineering-mathematics-1/src/lib/surfaces.ts'
import {
  circulation,
  flux,
  gaussFlux,
  stokesCirculation,
} from '../../engineering-mathematics-1/src/lib/vectorCalculus.ts'
import { near } from '../support/near.ts'

const PI = Math.PI

test('Taylor coefficients and polynomials', () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map((k) => coefficient('sin', k)),
    [0, 1, 0, -1 / 6, 0, 1 / 120],
  )
  near(taylor('exp', 1, 3), 1 + 1 + 1 / 2 + 1 / 6)
  near(taylor('log', 0.5, 3), 0.5 - 0.125 + 0.125 / 3)
  // limiting case: at the point of expansion every polynomial is exact
  for (const fn of ['exp', 'sin', 'log'] as const) near(taylor(fn, 0, 5), FUNCTIONS[fn](0))
})

test('the error never exceeds the Lagrange bound', () => {
  for (const fn of ['exp', 'sin', 'log'] as const)
    for (const x of [-0.9, -0.4, 0.3, 1, 2])
      for (let n = 0; n <= 10; n++)
        assert.ok(Math.abs(FUNCTIONS[fn](x) - taylor(fn, x, n)) <= remainderBound(fn, x, n) + 1e-12)
  assert.equal(remainderBound('log', -1, 3), Infinity)
})

test('lesson 01: square root, the number of terms for e, and the sine bound', () => {
  near(Math.abs(Math.sqrt(1.1) - 1.05), 0.001191, 1e-3)
  assert.ok(3 / 362880 < 1e-5)
  assert.ok(3 / 40320 > 1e-5)
  near(taylor('exp', 1, 8), 2.7182788, 1e-6)
  near(0.5 ** 5 / 120, 2.6e-4, 0.01)
})

test('gradient, Hessian test and the extremes on a circle', () => {
  const form = { a: 2, b: 1, c: 2 }
  near(value(form, 1, 1), 3)
  assert.deepEqual(gradient(form, 1, -1), [1, -1])
  assert.equal(classify(form), 'minimum')
  assert.equal(classify({ a: -1, b: 0, c: -1 }), 'maximum')
  assert.equal(classify({ a: 1, b: 2, c: 1 }), 'saddle')
  assert.equal(classify({ a: 1, b: 1, c: 1 }), 'inconclusive')
  // eigenvalues 3 and 1, along (1, 1) and (-1, 1)
  const { max, min, maxAt } = onCircle(form, 2)
  near(max, 6)
  near(min, 2)
  near(value(form, 2 * maxAt[0], 2 * maxAt[1]), 6)
  // limiting case: a round bowl has one value all round the circle
  const round = onCircle({ a: 1, b: 0, c: 1 }, 1)
  near(round.max, round.min)
})

test('cells: the cylindrical estimate is exact, the spherical one improves as the square', () => {
  const c = cylindricalCell([1, 2], [0, 1], [0, 1])
  near(c.exact, 1.5)
  near(c.estimate, 1.5)
  const whole = sphericalCell([0, 2], [0, PI], [0, 2 * PI])
  near(whole.exact, (4 / 3) * PI * 8)
  const error = (h: number) => {
    const cell = sphericalCell([1, 1 + h], [1, 1 + h], [0, h])
    return Math.abs(cell.estimate / cell.exact - 1)
  }
  near(error(0.02) / error(0.01), 4, 0.1)
})

test('flux and circulation agree with Gauss and Stokes', () => {
  // ball of radius 1 at the origin, k = 1: (4π/3)(2/5 + 1)
  near(gaussFlux(1, 1, 0), (4 / 3) * PI * 1.4)
  for (const [w, k, R, c] of [
    [1, 1, 1, 0],
    [-2, 0.5, 1.6, 1.5],
    [0, -2, 0.4, -1],
  ])
    near(flux(w, k, R, c), gaussFlux(k, R, c), 0.005)
  near(circulation(1, 1, 1, 0.5, PI / 3), stokesCirculation(1, 1, PI / 3), 1e-3)
  near(stokesCirculation(1, 1, 0), 2 * PI)
  // limiting case: the disc edge on to the curl has no circulation
  assert.ok(Math.abs(circulation(2, 1, 1.5, 1, PI / 2)) < 1e-3)
})
