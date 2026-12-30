import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  beam,
  beltRatio,
  cables,
  composite,
  cross,
  incline,
  plate,
  principal,
  scissor,
  solve,
  solveTruss,
  tipsFirst,
  topples,
  tripod,
  wrench,
} from '../../engineering-mechanics/src/lib/statics.ts'
import { near } from '../support/near.ts'

test('elimination solves a system and refuses a singular one', () => {
  near(
    solve(
      [
        [2, 1],
        [1, 3],
      ],
      [5, 10],
    )!,
    [1, 3],
    1e-12,
  )
  assert.equal(
    solve(
      [
        [1, 2],
        [2, 4],
      ],
      [1, 2],
    ),
    undefined,
  )
})

test('a wrench: parallel force and couple keep a pitch, coplanar forces have none', () => {
  const w = wrench([{ at: [2, 0, 0], force: [0, 10, 0] }])
  near(w.M, [0, 0, 20], 1e-12)
  near(w.pitch!, 0)
  near(w.point!, [2, 0, 0], 1e-12)
  const screw = wrench([{ at: [0, 0, 0], force: [0, 0, 5] }], [0, 0, 15])
  near(screw.pitch!, 3, 1e-12)
  // Only a couple: no axis
  assert.equal(wrench([], [1, 0, 0]).pitch, undefined)
  near(cross([1, 0, 0], [0, 1, 0]), [0, 0, 1])
})

test('three cables: a symmetric set shares the load equally', () => {
  const anchors: [number, number, number][] = [0, 1, 2].map((k) => {
    const a = (2 * Math.PI * k) / 3
    return [Math.cos(a), Math.sin(a), 1]
  })
  // Each cable is at 45°: vertical component T/√2, so T = 300√2/3
  near(
    cables([0, 0, 0], anchors, [0, 0, -300])!,
    [100 * Math.SQRT2, 100 * Math.SQRT2, 100 * Math.SQRT2],
    1e-9,
  )
  assert.equal(
    cables(
      [0, 0, 0],
      [
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
      ],
      [0, 0, -1],
    ),
    undefined,
  )
})

test('the plate is in equilibrium: forces and moments vanish', () => {
  const s = plate(2, 1, 1, 100, 50, 1.5, 0.5)!
  // Moment about the x axis: cable z at y = b against the weights
  near(s.T * Math.SQRT1_2 * 1, 100 * 0.5 + 50 * 0.5, 1e-9)
  near(s.A[2] + s.B[2] + s.T * s.cable[2], 150, 1e-9)
})

test('the space truss: a load down the axis puts the three legs in equal compression', () => {
  const t = solveTruss(tripod(2, 1), [{ joint: 3, force: [0, 0, -30] }])!
  const [a, b, c] = t.forces.slice(3)
  near([b, c], [a, a], 1e-9)
  // The legs rise at 45°: 3 F sin45 = -30
  near(a, -30 / (3 * Math.SQRT1_2), 1e-9)
  assert.ok(t.forces.slice(0, 3).every((f) => f > 0))
  near(t.reactions[2] + t.reactions[4] + t.reactions[5], 30, 1e-9)
})

test('friction on a slope and the belt ratio', () => {
  near(incline(Math.PI / 6, 0.7, 100, 0).needed, 50, 1e-9)
  assert.ok(incline(Math.atan(0.5) - 1e-6, 0.5, 100, 0).holds)
  assert.ok(!incline(Math.atan(0.5) + 1e-3, 0.5, 100, 0).holds)
  assert.ok(tipsFirst(1, 4, 0.5) && !tipsFirst(2, 1, 0.5))
  near(beltRatio(0.3, Math.PI), Math.exp(0.3 * Math.PI), 1e-12)
  near(beltRatio(0, 10), 1)
})

test('composite body: two equal cubes, and the principal axes of a known matrix', () => {
  const c = composite([
    { mass: 1, at: [0, 0, 0], size: [1, 1, 1] },
    { mass: 1, at: [2, 0, 0], size: [1, 1, 1] },
  ])
  near(c.centre, [1, 0, 0], 1e-12)
  near(c.I[0][0], 1 / 3, 1e-12)
  near(c.I[1][1], 1 / 3 + 2, 1e-12)
  const p = principal([
    [2, 1, 0],
    [1, 2, 0],
    [0, 0, 5],
  ])
  near(
    p.map((x) => x.value),
    [5, 3, 1],
    1e-9,
  )
  near(Math.abs(p[1].axis[0]), Math.SQRT1_2, 1e-9)
})

test('a central load on a beam gives PL/4, a uniform load wL²/8', () => {
  near(beam(30, 3, 0, 6).M(3), 45)
  near(beam(0, 3, 4, 10).M(5), 50)
  near(beam(20, 3, 4, 10).V(10), -beam(20, 3, 4, 10).RB)
})

test('the scissor lift needs W cot θ without a spring, and V has slope 2L cos θ times the push', () => {
  near(scissor(1000, 0, 0.6, Math.PI / 4).P, 1000)
  const th = 0.6,
    h = 1e-6
  const slope = (scissor(1000, 5000, 0.6, th + h).V - scissor(1000, 5000, 0.6, th - h).V) / (2 * h)
  near(slope, 2 * 0.6 * Math.sin(th) * scissor(1000, 5000, 0.6, th).P, 1e-4)
})

test('a tall block on a slope it does not slide on still topples', () => {
  const a = (20 * Math.PI) / 180
  const s = incline(a, 0.5, 100, 0)
  assert.ok(s.holds && topples(s.friction, s.N, 0.4, 2))
  assert.ok(!topples(s.friction, s.N, 1, 0.8))
})
