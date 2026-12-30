// Spec 06, requirement 10: reactions, shear, moment and deflection of the beam lab, against textbook formulas.
// Units kN, m, kN.m^2; downward loads, sagging moment and upward deflection positive.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { solveBeam, type Beam } from '../../strength-of-materials/src/lib/beam.ts'
import { near } from '../support/near.ts'

const ss: Beam = { support: 'ss', P: 0, a: 3, w: 0, L: 6, EI: 20000 }
const cant: Beam = { ...ss, support: 'cant' }

test('simply supported, point load at mid span: P/2, PL/4, PL^3/48EI', () => {
  const b = solveBeam({ ...ss, P: 20 })
  near([b.RA, b.MA], [10, 0])
  near([b.shear(1), b.shear(5)], [10, -10])
  near(b.moment(3), 30)
  // 20 216/(48 20000) = 0.0045
  near(b.deflection(3), -0.0045, 1e-12)
})

test('simply supported, point load off centre: Pb/L, Pab/L, Pa^2 b^2/3EIL', () => {
  const b = solveBeam({ ...ss, P: 20, a: 2 })
  near(b.RA, 40 / 3)
  near([b.shear(1), b.shear(4)], [40 / 3, -20 / 3])
  near(b.moment(2), 80 / 3)
  // 20 4 16/(3 20000 6) = 1/281.25
  near(b.deflection(2), -1280 / 360000, 1e-12)
  // Greatest deflection, a < b: at sqrt((L^2 - a^2)/3) from the far end, P a (L^2 - a^2)^1.5/(9 sqrt3 L EI)
  const x = 6 - Math.sqrt(32 / 3)
  const most = (20 * 2 * 32 ** 1.5) / (9 * Math.sqrt(3) * 6 * 20000)
  near(b.deflection(x), -most, 1e-12)
  assert.ok(b.deflection(x) < b.deflection(x - 0.05) && b.deflection(x) < b.deflection(x + 0.05))
})

test('simply supported, uniform load: wL/2, wL^2/8, 5wL^4/384EI, end slope wL^3/24EI', () => {
  const b = solveBeam({ ...ss, w: 10 })
  near(b.RA, 30)
  near([b.shear(0), b.shear(3), b.shear(6)], [30, 0, -30])
  near(b.moment(3), 45)
  // 5 10 1296/(384 20000) = 0.0084375
  near(b.deflection(3), -0.0084375, 1e-12)
  // 10 216/(24 20000) = 0.0045
  near(b.deflection(1e-6) / 1e-6, -0.0045, 1e-8)
})

test('cantilever, load at the free end: wall moment -PL, tip PL^3/3EI', () => {
  const b = solveBeam({ ...cant, P: 20, a: 6 })
  near([b.RA, b.MA], [20, -120])
  near([b.shear(3), b.moment(0), b.moment(3), b.moment(6)], [20, -120, -60, 0])
  // 20 216/(3 20000) = 0.072
  near(b.deflection(6), -0.072, 1e-12)
})

test('cantilever, load part way: tip P a^2 (3L - a)/6EI, straight and unloaded beyond the load', () => {
  const b = solveBeam({ ...cant, P: 20, a: 2 })
  near([b.RA, b.MA], [20, -40])
  near([b.shear(4), b.moment(4)], [0, 0])
  // 20 4 16/(6 20000) = 4/375
  near(b.deflection(6), -4 / 375, 1e-12)
  near(b.deflection(6) - b.deflection(5), b.deflection(4) - b.deflection(3), 1e-12)
})

test('cantilever, uniform load: wL, -wL^2/2, tip wL^4/8EI', () => {
  const b = solveBeam({ ...cant, w: 10 })
  near([b.RA, b.MA], [60, -180])
  near([b.shear(6), b.moment(6)], [0, 0])
  // 10 1296/(8 20000) = 0.081
  near(b.deflection(6), -0.081, 1e-12)
})

test('both loads together add', () => {
  const b = solveBeam({ ...ss, P: 20, a: 2, w: 10 })
  near(b.RA, 40 / 3 + 30)
  // at 3 m: point load 20 2 3/6 = 20, uniform load 45
  near(b.moment(3), 65)
  // at 2 m: 1280/360000 + w x (L^3 - 2 L x^2 + x^3)/24EI = 10 2 (216 - 48 + 8)/480000 = 3520/480000
  near(b.deflection(2), -(1280 / 360000 + 3520 / 480000), 1e-12)
})

test('equilibrium, end conditions, dV/dx = -w, dM/dx = V and EI y" = M over the sliders', () => {
  const h = 1e-4
  for (const support of ['ss', 'cant'] as const)
    for (const L of [2, 6, 10])
      for (const a of [0.5, L / 2, L - 0.5])
        for (const [P, w] of [
          [60, 0],
          [0, 30],
          [20, 10],
        ]) {
          const what = `${support} L=${L} a=${a} P=${P} w=${w}`
          const EI = 5000
          const b = solveBeam({ support, P, a, w, L, EI })
          near(b.deflection(0), 0, 1e-12, what)
          if (support === 'ss') {
            const RB = -b.shear(L)
            near(b.RA + RB, P + w * L, 1e-9, what)
            near(RB * L, P * a + (w * L * L) / 2, 1e-9, what)
            near([b.moment(0), b.moment(L)], [0, 0], 1e-9, what)
            near(b.deflection(L), 0, 1e-12, what)
          } else {
            near([b.shear(L), b.moment(L)], [0, 0], 1e-9, what)
            near(b.deflection(h) / h, 0, 1e-4, what)
          }
          // Away from the load and the ends
          for (const x of [0.2, a - 0.2, a + 0.2, L - 0.2]) {
            near((b.shear(x + h) - b.shear(x - h)) / (2 * h), -w, 1e-6, what)
            near((b.moment(x + h) - b.moment(x - h)) / (2 * h), b.shear(x), 1e-6, what)
            const curvature = (b.deflection(x + h) - 2 * b.deflection(x) + b.deflection(x - h)) / (h * h)
            near(EI * curvature, b.moment(x), 0.01, what)
          }
        }
})

test('a load beyond the end of the span acts at the end', () => {
  // The span slider can be made shorter than the load position
  const long = solveBeam({ ...cant, P: 20, a: 8 })
  const end = solveBeam({ ...cant, P: 20, a: 6 })
  near([long.RA, long.MA, long.deflection(6)], [end.RA, end.MA, end.deflection(6)])
})
