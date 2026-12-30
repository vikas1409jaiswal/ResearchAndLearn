// Spec 16, group A. Expected values are worked by hand.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  areaCentroid,
  boxStability,
  capillaryRise,
  couette,
  gate,
  heeled,
  laplace,
  meniscus,
  quarterGate,
  spinning,
  surfaceSlope,
} from '../../fluid-mechanics/src/lib/statics.ts'

const close = (actual: number, expected: number, within = 1e-3) =>
  assert.ok(Math.abs(actual - expected) <= within, `${actual} is not ${expected} ± ${within}`)

test('Couette flow: stress mu U / h and a straight profile', () => {
  const f = couette(0.29, 1.5, 0.002)
  close(f.tau, 217.5)
  close(f.u(0.001), 0.75)
  assert.equal(f.u(0), 0)
})

test('capillary rise, its sign and its limit', () => {
  close(capillaryRise(0.073, 0, 1000, 0.001) * 1000, 29.77, 0.01)
  close(capillaryRise(0.48, 140, 13600, 0.002) * 1000, -5.51, 0.01)
  // A very wide tube shows almost no rise
  assert.ok(capillaryRise(0.073, 0, 1000, 1) < 1e-4)
  // At 90 degrees the surface is flat
  assert.equal(meniscus(0.5, 1, 90), 0)
  close(meniscus(1, 1, 0), 1, 1e-9)
})

test('Young–Laplace: a drop has 2σ/R and a cylinder σ/R', () => {
  close(laplace(0.073, 0.001, 0.001), 146)
  close(laplace(0.073, 0.001, Infinity), 73)
})

test('gate: inclined example of the lesson', () => {
  const r = gate(2, 3, 60, 2)
  close(r.hc, 3.299, 1e-3)
  close(r.F / 1000, 194.19, 0.05)
  close(r.ycp - r.ybar, 0.1969, 1e-3)
  // Limit: a gate far below the surface has its resultant at the centroid
  const deep = gate(1000, 3, 90, 2)
  close(deep.ycp - deep.ybar, 0, 1e-3)
  // A vertical gate from the surface: two thirds of the depth
  close(gate(0, 3, 90, 2).hcp, 2, 1e-9)
})

test('radial gate', () => {
  const r = quarterGate(2, 1, 3)
  close(r.Fh / 1000, 117.72, 0.01)
  close(r.Fv / 1000, 151.32, 0.01)
  close(r.below, 52.12, 0.05)
  // Limit: a very high head pushes along the mean normal, at 45 degrees
  close(quarterGate(1, 1e6, 1).below, 45, 1e-3)
})

test('floating box', () => {
  close(
    areaCentroid([
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ]).A,
    4,
  )
  close(boxStability(1, 1, 0.6).GM, -0.0611, 1e-3)
  close(boxStability(2, 1, 0.5).GM, 0.4167, 1e-3)
  // Upright there is no righting arm, and for a small heel GZ = GM sin φ
  close(heeled(2, 1, 0.5, 0).GZ, 0, 1e-6)
  close(heeled(2, 1, 0.5, 2).GZ, 0.4167 * Math.sin((2 * Math.PI) / 180), 1e-4)
})

test('rigid-body motion', () => {
  close(surfaceSlope(3, 0), 0.3058, 1e-4)
  assert.equal(surfaceSlope(0, 2), 0)
  const p = spinning(10, 0.2, 0.3)
  close(p.rise, 0.2039, 1e-4)
  // The volume is kept: the middle falls by as much as the rim rises
  close(p.centre + p.rim, 0.6, 1e-12)
  close(p.height(0), p.centre, 1e-12)
  assert.equal(spinning(0, 0.2, 0.3).rim, 0.3)
  assert.ok(spinning(12, 0.2, 0.1).dry)
})
