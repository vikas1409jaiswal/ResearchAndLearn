import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  beadEnergy,
  beadReach,
  beadStart,
  beadStep,
  curve,
  envelope,
  flight,
  frenet,
  impact,
  orbit,
  range,
} from '../../engineering-mechanics/src/lib/particle.ts'
import { cross } from '../../engineering-mechanics/src/lib/statics.ts'
import { near } from '../support/near.ts'

test('without drag the flight lands at the range formula', () => {
  const s = flight([20 * Math.SQRT1_2, 0, 20 * Math.SQRT1_2], 0, [0, 0, 0], 9.81)
  near(s[s.length - 1].p[0], range(20, Math.PI / 4, 9.81), 0.01)
  near(envelope(range(20, Math.PI / 4, 9.81), 20, 9.81), 0)
})

test('a helix has constant curvature a / (a² + c²)', () => {
  const s = curve(2, 2, 1, 3, 0.7)
  const f = frenet(s.v, s.a)
  near(f.curvature, 2 / 5)
  near(f.at, 0)
})

test('the bead keeps its energy', () => {
  let s = [2, 0.5, 0, 0]
  const before = beadEnergy(s, 1, 9.81).total
  for (let i = 0; i < 2000; i++) s = beadStep(s, 1, 9.81, 0.005)
  near(beadEnergy(s, 1, 9.81).total, before, 1e-3)
})

test('equal spheres in a head-on elastic impact exchange velocities', () => {
  const [a, b] = impact(1, 1, [3, 0, 0], [-1, 0, 0], [1, 0, 0], 1)
  near(a, [-1, 0, 0])
  near(b, [3, 0, 0])
})

test('a circular orbit has speed √(μ/a), and r × v is constant on an ellipse', () => {
  near(Math.hypot(...orbit(4, 0, 16, 1).v), 2)
  const one = orbit(3, 0.6, 10, 0.4),
    two = orbit(3, 0.6, 10, 2.9)
  near(cross(one.p, one.v)[2], cross(two.p, two.v)[2])
  near(cross(one.p, one.v)[2], Math.sqrt(10 * 3 * (1 - 0.36)))
})

test('the bead starts with the speed asked for, and stays within the reach its energy allows', () => {
  for (const depth of [0.1, 1])
    for (const x of [-2.4, 2.4])
      for (const u of [-3, 3])
        for (const y of [-1.2, 0.4]) {
          let s = beadStart(x, y, u, depth)
          near(beadEnergy(s, depth, 9.81).kinetic, 4.5)
          const [X, Y] = beadReach(beadEnergy(s, depth, 9.81).total, depth, 9.81)
          for (let i = 0; i < 2400; i++) {
            s = beadStep(s, depth, 9.81, 0.005)
            assert.ok(
              Math.abs(s[0]) <= X + 0.01 && Math.abs(s[1]) <= Y + 0.01,
              `${x} ${y} ${u}: ${s[0]} ${s[1]}`,
            )
          }
        }
})
