// Spec 14, group A: hand-worked values and limiting cases.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  barsBetweenWalls,
  bulkModulus,
  cubeSection,
  hooke,
  mohrCircles,
  necking,
  normalFrom,
  permanentStrain,
  principalStresses,
  sharedLoad,
  shearModulus,
  tensilePoint,
  traction,
  transformPlane,
  trueStress,
  yieldStrain,
} from '../../strength-of-materials/src/lib/stress.ts'
import { near } from '../support/near.ts'

const steel = { E: 200000, K: 500, n: 0.2 }

test('tensile: elastic below the meeting strain, necking at strain n', () => {
  near(trueStress(steel, 0.0001), 20, 1e-9)
  const ey = yieldStrain(steel)
  near(steel.E * ey, steel.K * ey ** steel.n, 1e-6)
  const neck = necking(steel)
  // Considère: the engineering stress is greatest there
  assert.ok(neck.engUltimate > tensilePoint(steel, 0.19).engStress)
  assert.ok(neck.engUltimate > tensilePoint(steel, 0.21).engStress)
  // limiting case: at small strain true and engineering values agree
  const small = tensilePoint(steel, 1e-5)
  near([small.strain, small.engStress], [small.eps, small.trueStress], 1e-3)
  near(permanentStrain(steel, 0.0001), 0)
})

test('traction and principal stresses', () => {
  const st = { sx: 50, sy: -30, sz: 0, txy: 30, tyz: 0, tzx: 0 }
  near(traction(st, [1, 0, 0]).t, [50, 30, 0])
  // centre 10, radius 50
  near(principalStresses(st), [60, 0, -40], 1e-9)
  // limiting case: equal stresses all round give no shear on any plane
  const p = { sx: 7, sy: 7, sz: 7, txy: 0, tyz: 0, tzx: 0 }
  near(principalStresses(p), [7, 7, 7])
  near(traction(p, normalFrom(0.7, 1.1)).shear, 0, 1e-9)
  // all six components: the invariants of the roots
  const f = { sx: 10, sy: 20, sz: 30, txy: 4, tyz: 5, tzx: 6 }
  const [a, b, c] = principalStresses(f)
  near(a + b + c, 60, 1e-9)
  near(a * b + b * c + c * a, 200 + 600 + 300 - 16 - 25 - 36, 1e-8)
})

test('cube section: a square across an axis, a hexagon across the diagonal', () => {
  assert.equal(cubeSection([0, 0, 1], 1).length, 4)
  const d = 1 / Math.sqrt(3)
  assert.equal(cubeSection([d, d, d], 1).length, 6)
})

test('plane transformation and Mohr circles', () => {
  const r = transformPlane(80, -20, 0, 0)
  near([r.sn, r.tn, r.s1, r.s2], [80, 0, 80, -20])
  // limiting case: the face at 45° to the principal axes carries the maximum shear
  near(Math.abs(transformPlane(80, -20, 0, Math.PI / 4).tn), 50)
  const [big, upper, lower] = mohrCircles(0, 100, 40)
  near([big.radius, big.centre, upper.radius, lower.radius], [50, 50, 30, 20])
})

test('Hooke: moduli and limits', () => {
  near(shearModulus(200, 0.25), 80)
  near(bulkModulus(200, 0.25), 400 / 3)
  const u = hooke(100, 0, 0, 200000, 0.3)
  near([u.ex, u.ey], [0.0005, -0.00015], 1e-12)
  // limiting case: incompressible at ν = 0.5
  near(hooke(10, 20, 30, 1000, 0.5).volume, 0, 1e-12)
})

test('bars between walls', () => {
  const bar = { L: 100, A: 100, E: 1000, alpha: 1e-5 }
  // two equal bars share a junction load equally
  const half = barsBetweenWalls([bar, bar], { P: 1000, dT: 0, gap: 0 })
  near([half.N1, half.N2], [500, -500])
  // heating only: N = -E A alpha dT
  near(barsBetweenWalls([bar, bar], { P: 0, dT: 50, gap: 0 }).N1, -50)
  // limiting case: a gap too wide to close leaves the bar free
  const free = barsBetweenWalls([bar, bar], { P: 0, dT: 50, gap: 1 })
  assert.equal(free.touching, false)
  near([free.N1, free.N2], [0, 0])
})

test('core and tube: the stiffer part takes more, and heating alone is self-balanced', () => {
  const core = { A: 100, E: 200, alpha: 12e-6 },
    tube = { A: 100, E: 100, alpha: 17e-6 }
  near(sharedLoad({ P: 300, dT: 0, L: 1 }, core, tube).core, 200)
  const hot = sharedLoad({ P: 0, dT: 40, L: 1 }, core, tube)
  near(hot.core + hot.tube, 0)
  assert.ok(hot.core > 0)
})
