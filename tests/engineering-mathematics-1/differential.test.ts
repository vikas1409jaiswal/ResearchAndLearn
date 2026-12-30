// Spec 11, group C: lab functions with values worked by hand, and the numbers of the lessons computed again.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  coefficient,
  epicycles,
  partialSum,
  powerShare,
} from '../../engineering-mathematics-1/src/lib/fourier.ts'
import { integral, magnitude, poles } from '../../engineering-mathematics-1/src/lib/laplace.ts'
import { dalembert, displacement, frequency } from '../../engineering-mathematics-1/src/lib/membrane.ts'
import { exact, picard, slope } from '../../engineering-mathematics-1/src/lib/ode.ts'
import { at, classify, expm } from '../../engineering-mathematics-1/src/lib/phase.ts'
import { besselJ, harmonic, legendre } from '../../engineering-mathematics-1/src/lib/special.ts'
import { near } from '../support/near.ts'

const PI = Math.PI

test('the forced first-order equation: the exact solution satisfies it', () => {
  for (const eq of [
    { a: 1, b: 1, w: 2 },
    { a: 0, b: 1.5, w: 3 },
    { a: 2, b: 1, w: 0 },
    { a: 0, b: 1, w: 0 },
  ]) {
    near(exact(eq, 0.7, 0), 0.7)
    const h = 1e-5
    near((exact(eq, 0.7, 1 + h) - exact(eq, 0.7, 1 - h)) / (2 * h), slope(eq, 1, exact(eq, 0.7, 1)), 1e-6)
  }
  // lesson 08: Picard and the RC circuit
  near(picard(3, 1), 1 + 1 + 1 / 2 + 1 / 6)
  near(1 - Math.exp(-2), 0.865, 1e-3)
})

test('matrix exponential and the kinds of equilibrium', () => {
  near(expm([0, 1, -4, 0], 0.7), [Math.cos(1.4), Math.sin(1.4) / 2, -2 * Math.sin(1.4), Math.cos(1.4)])
  near(expm([0, 1, 0, 0], 2), [1, 2, 0, 1])
  near(at([0, 1, 1, 0], [1, 0], 1), [Math.cosh(1), Math.sinh(1)])
  near(expm([1, 2, 3, 4], 0), [1, 0, 0, 1])
  assert.equal(classify([0, 1, -5, -2]), 'stable spiral')
  assert.equal(classify([-1, 0, 0, -3]), 'stable node')
  assert.equal(classify([1, 0, 0, -2]), 'saddle')
  assert.equal(classify([0, 1, -1, 0]), 'centre')
  assert.equal(classify([2, 0, 0, 2]), 'unstable improper or star node')
  assert.equal(classify([0, 1, 0, 0]), 'line of equilibria')
})

test('Laplace transforms agree with the defining integral', () => {
  for (const [signal, a, w] of [
    ['step', 0, 1],
    ['exponential', 1, 1],
    ['ramp', 0.5, 1],
    ['sine', 0.6, 2],
  ] as const)
    near(magnitude(signal, a, w, [1, 0]), integral(signal, a, w, 1), 1e-5)
  assert.equal(magnitude('exponential', 2, 1, [-2, 0]), Infinity)
  assert.deepEqual(poles('sine', 1, 3), [
    [-1, 3],
    [-1, -3],
  ])
})

test('Fourier coefficients, convergence and the share of power', () => {
  near(coefficient('square', 1), 4 / PI)
  assert.equal(coefficient('square', 2), 0)
  near(coefficient('sawtooth', 2), -1 / PI)
  near(coefficient('triangle', 3), -8 / (9 * PI * PI))
  near(partialSum('square', 2000, PI / 2), 1, 1e-3)
  near(partialSum('triangle', 200, PI / 2), 1, 1e-2)
  near(partialSum('sawtooth', 4000, PI / 2), 0.5, 1e-3)
  near(powerShare('square', 1), 8 / PI ** 2)
  near(powerShare('triangle', 500), 1, 1e-6)
  // the last epicycle ends at the height of the partial sum
  const centres = epicycles('square', 4, 0.8)
  near(centres[centres.length - 1][1], partialSum('square', 4, 0.8))
})

test('membrane frequencies, edges and d’Alembert', () => {
  near(frequency(1, 1, 80, 0.4), 141.42, 0.01)
  near(frequency(1, 2, 80, 0.4), 223.61, 0.01)
  const m = { m: 3, n: 2, mix: 0.4, c: 1, L: 1 }
  near(displacement(m, 0, 0.3, 0.1), 0)
  near(displacement(m, 1, 0.3, 0.1), 0)
  near(dalembert(Math.sin, 2, 0.4, 0.3), Math.sin(0.4) * Math.cos(0.6))
  // lesson 12: the time at which the rod is half as hot
  near(Math.log(2) / (1e-4 * (PI / 0.5) ** 2), 176, 1)
})

test('Legendre, Bessel and spherical harmonics', () => {
  near(legendre(2, 0.5), -0.125)
  near(legendre(3, 0.5), (5 * 0.125 - 1.5) / 2)
  near(legendre(1, 0.6, 1), 0.8)
  near(besselJ(0, 0), 1)
  near(besselJ(0, 2.404825557695773), 0, 1e-9)
  near(besselJ(1, 1), 0.4400505857, 1e-9)
  near(harmonic(0, 0, 1, 2), 1 / Math.sqrt(4 * PI))
  // normalised and orthogonal over the sphere
  const overlap = (a: [number, number], b: [number, number]) => {
    const n = 100
    let sum = 0
    for (let i = 0; i < n; i++) {
      const phi = (PI * (i + 0.5)) / n
      for (let j = 0; j < n; j++) {
        const theta = (2 * PI * (j + 0.5)) / n
        sum += harmonic(...a, phi, theta) * harmonic(...b, phi, theta) * Math.sin(phi)
      }
    }
    return (sum * PI * 2 * PI) / (n * n)
  }
  near(overlap([3, 2], [3, 2]), 1, 1e-3)
  near(overlap([2, -1], [2, -1]), 1, 1e-3)
  near(overlap([3, 1], [1, 1]), 0, 1e-3)
  // lesson 13: the drum
  near((2.405 * 80) / (2 * PI * 0.2), 153, 0.5)
})
