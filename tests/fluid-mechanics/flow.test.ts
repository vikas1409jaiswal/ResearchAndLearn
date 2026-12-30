// Spec 16, group D. Expected values are worked by hand or taken from standard gas tables.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  areaRatio,
  channel,
  impeller,
  jump,
  machFor,
  normalShock,
  nozzle,
  npsh,
  obliqueShock,
  operatingPoint,
  prandtlMeyer,
  pressureRatio,
} from '../../fluid-mechanics/src/lib/flow.ts'
import { near } from '../support/near.ts'

test('isentropic flow and the normal shock against the gas tables', () => {
  near(areaRatio(2), 1.6875, 1e-4)
  near(machFor(1.6875, true), 2, 1e-4)
  near(machFor(1, false), 1)
  near(pressureRatio(1), 0.5283, 1e-4)
  const s = normalShock(2)
  near(s.M2, 0.5774, 1e-4)
  near(s.p, 4.5, 1e-9)
  near(s.p0, 0.7209, 1e-4)
  near(normalShock(1).p, 1)
})

test('nozzle regimes, with the throat choked below the first critical pressure', () => {
  const { P1, P2, P3 } = nozzle(2, 0.7)
  near(P1, 0.937, 1e-3)
  near(P3, 0.0939, 1e-3)
  assert.ok(P3 < P2 && P2 < P1)
  near(nozzle(2, 1).M[100], 0)
  assert.equal(nozzle(2, 0.97).shock, null)
  const inside = nozzle(2, 0.7)
  assert.ok(inside.shock! > 0.5 && inside.shock! < 1)
  near(inside.p[200], 0.7, 2e-3)
  near(nozzle(2, 0.05).M[200], 2.197, 1e-3)
})

test('oblique shock and the expansion fan', () => {
  const r = obliqueShock(2.5, 15)
  near(r.weak, 36.94, 0.05)
  near(r.after!.M2, 1.874, 2e-3)
  near(r.after!.p, 2.468, 3e-3)
  near(r.thetaMax, 29.8, 0.05)
  assert.equal(obliqueShock(1.5, 30).after, null)
  near(prandtlMeyer(1), 0)
  near(prandtlMeyer(2), 26.38, 0.01)
})

test('open channels: Manning, critical depth and the jump', () => {
  const ch = channel(3, 0)
  near(ch.flow(1, 0.001, 0.015), 4.5, 0.01)
  near(ch.normalDepth(4.5, 0.001, 0.015), 1, 2e-3)
  near(ch.criticalDepth(6), (4 / 9.81) ** (1 / 3), 1e-6)
  const j = jump(2, 0.3)
  near(j.froude, 3.886, 1e-3)
  near(j.y2, 1.506, 2e-3)
  near(j.loss, 0.971, 3e-3)
  near(j.energy(0.3) - j.energy(j.y2), j.loss, 1e-6)
  assert.ok(!jump(2, 1).supercritical)
})

test('impeller head, pump operating point and suction head', () => {
  const r = impeller(1450, 0.15, 0.02, 25, 0.05)
  near(r.H, 39.7, 0.05)
  near(impeller(1450, 0.15, 0.02, 90, 0.05).Vt, r.u2, 1e-9)
  const base = { H0: 40, Qmax: 0.06, Hst: 10, K: 4000, speed: 1, layout: 'one' } as const
  const o = operatingPoint(base)
  near(o.Q, 0.04456, 1e-5)
  near(o.H, 17.94, 0.01)
  near(operatingPoint({ ...base, Hst: 50 }).Q, 0)
  near(npsh(101300, 2340, 3, 0.5), 6.59, 0.01)
})
