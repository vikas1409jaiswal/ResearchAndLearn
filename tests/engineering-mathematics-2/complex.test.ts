import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  byResidues,
  cauchyRiemann,
  circleIntegral,
  quotient,
  FUNCTIONS,
  INTEGRANDS,
  mobius,
  toSphere,
} from '../../engineering-mathematics-2/src/lib/complex.ts'
import { cabs, cmul, type Cx } from '../../shared/src/numeric.ts'
import { near } from '../support/near.ts'

const same = (a: number[], b: number[], tol = 1e-6) => a.forEach((x, i) => near(x, b[i], tol))

test('complex products and quotients', () => {
  same(cmul([1, 2], [3, 4]), [-5, 10])
  same(quotient([1, 0], [0, 1]), [0, -1])
  assert.equal(quotient([1, 0], [0, 0])[0], Infinity)
})

test('analytic functions satisfy Cauchy–Riemann, the conjugate does not', () => {
  for (const fn of ['square', 'exp', 'sin', 'inverse'] as const)
    same(cauchyRiemann(FUNCTIONS[fn], [0.7, -0.4]), [0, 0], 1e-5)
  // u = x, v = −y: u_x − v_y = 2
  same(cauchyRiemann(FUNCTIONS.conjugate, [0.7, -0.4]), [2, 0], 1e-6)
})

test('the integral round a circle equals 2πi times the residues inside', () => {
  // 1/z round the unit circle: 2πi
  same(circleIntegral(INTEGRANDS['one-pole'].f, [0, 0], 1), [0, 2 * Math.PI])
  // 1/(z² + 1) round the pole at i only: 2πi/(2i) = π
  same(circleIntegral(INTEGRANDS['two-poles'].f, [0, 1], 0.8), [Math.PI, 0])
  same(byResidues(INTEGRANDS['two-poles'], [0, 1], 0.8)!, [Math.PI, 0])
  // Both poles: the residues cancel
  same(circleIntegral(INTEGRANDS['two-poles'].f, [0, 0], 2), [0, 0])
  same(circleIntegral(INTEGRANDS['double-pole'].f, [0, 0], 1), [0, 2 * Math.PI])
})

test('limiting cases: no pole inside gives zero, a pole on the circle gives no value', () => {
  same(circleIntegral(INTEGRANDS.entire.f, [1, 1], 2), [0, 0])
  same(circleIntegral(INTEGRANDS['one-pole'].f, [2, 0], 1), [0, 0])
  assert.equal(byResidues(INTEGRANDS['one-pole'], [1, 0], 1), undefined)
})

test('stereographic projection', () => {
  same(toSphere([0, 0]), [0, 0, -1])
  same(toSphere([1, 0]), [1, 0, 0])
  // Far away tends to the north pole
  same(toSphere([1e6, 0]), [0, 0, 1], 1e-5)
})

test('the Cayley map takes the real axis to the unit circle', () => {
  const cayley = (z: Cx) => mobius([1, 0], [0, -1], [1, 0], [0, 1], z)
  for (const x of [-3, -0.5, 0, 2]) near(cabs(cayley([x, 0])), 1, 1e-9)
  same(cayley([0, 1]), [0, 0])
})
