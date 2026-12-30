// Spec 14, group C: hand-worked values and limiting cases.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  bracketFrame,
  eulerLoad,
  holeKt,
  impactFactor,
  inKern,
  K,
  kirsch,
  lame,
  modeShape,
  plasticRect,
  roundBar,
  secantStress,
} from '../../strength-of-materials/src/lib/failure.ts'
import { near } from '../support/near.ts'

test('round bar: torsion alone is pure shear', () => {
  const s = roundBar(0, 0, 1e6, 50)
  const tau = (16 * 1e6) / (Math.PI * 50 ** 3)
  near([s.s1, s.s2, s.tresca, s.mises], [tau, -tau, 2 * tau, Math.sqrt(3) * tau], 1e-9)
  // limiting case: axial load alone
  near(roundBar(1000, 0, 0, 10).mises, 4000 / (Math.PI * 100), 1e-9)
})

test('kern of a rectangle is a rhombus', () => {
  assert.ok(inKern(100 / 6, 0, 60, 100))
  assert.ok(!inKern(17, 0, 60, 100))
  assert.ok(!inKern(10, 6, 60, 100))
})

test('Lame: boundary pressures, and the thin wall', () => {
  const c = lame(10, 2, 100, 150)
  near([c.radial(100), c.radial(150)], [-10, -2])
  // limiting case: thin wall, hoop = p r / t
  near(lame(1, 0, 1000, 1001).hoop(1000), 1000, 1)
})

test('Kirsch: three times at the side, minus one at the top, remote field far away', () => {
  near(kirsch(1, 1, 1, Math.PI / 2).st, 3)
  near(kirsch(1, 1, 1, 0).st, -1)
  near([kirsch(1, 1, 1, 0.3).sr, kirsch(1, 1, 1, 0.3).srt], [0, 0])
  const far = kirsch(5, 1, 1e4, 0.7)
  near([far.sx, far.sy], [5, 0], 1e-6)
  near(holeKt(0), 3)
})

test('energy: impact and reciprocity', () => {
  near(impactFactor(0, 1), 2)
  near(impactFactor(4, 1), 4)
  // Maxwell: the sideways movement per unit down load equals the down movement per unit side load
  near(bracketFrame(1, 0, 3, 2, 10).across, bracketFrame(0, 1, 3, 2, 10).down)
  const f = bracketFrame(6, 4, 3, 2, 10)
  near([f.arm(2), f.column(3)], [f.down, f.across], 1e-9)
  // limiting case: no column leaves a cantilever
  near(bracketFrame(6, 0, 0, 2, 10).down, (6 * 8) / 30)
})

test('columns', () => {
  near(K.fp, 0.6992, 1e-4)
  near(eulerLoad(200, 100, 10, 'pp'), 4 * eulerLoad(200, 100, 10, 'fc'), 1e-9)
  for (const ends of ['pp', 'fp', 'ff'] as const) near([modeShape(ends, 0), modeShape(ends, 1)], [0, 0], 1e-9)
  near(modeShape('fc', 1), 1)
  const col = { A: 100, r: 5, c: 8, e: 0, Le: 200, E: 1000 }
  // limiting case: no eccentricity gives the plain compressive stress
  near(secantStress(10, col), 0.1)
  assert.equal(secantStress((Math.PI ** 2 * 1000 * 100 * 25) / 200 ** 2, col), Infinity)
})

test('plastic rectangle', () => {
  const p = plasticRect(10, 20, 100)
  near(p.Mp / p.My, 1.5)
  near([p.core(p.My), p.core(p.Mp)], [10, 0], 1e-6)
  // the stresses carry the moment
  const M = 1.25 * p.My
  let sum = 0
  for (let i = 0; i < 4000; i++) {
    const y = -10 + (i + 0.5) * 0.005
    sum += -p.stress(M, y) * y * 10 * 0.005
  }
  near(sum, M, M * 1e-5)
  near(p.stress(p.My, -10), 100, 1e-9)
})
