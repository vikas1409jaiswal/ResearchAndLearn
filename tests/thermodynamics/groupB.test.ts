// Expected values are worked by hand or taken from the isentropic flow tables
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { entropy, isentropicT, machine } from '../../thermodynamics/src/lib/efficiency.ts'
import {
  area,
  areaRatio,
  chokedFlow,
  machFromArea,
  nozzle,
  pressureRatio,
  shock,
} from '../../thermodynamics/src/lib/nozzle.ts'
import {
  approach,
  carnotCycle,
  carnotEfficiency,
  carnotPath,
  closedExergy,
  equalise,
  flowExergy,
  heatExergy,
  plant,
} from '../../thermodynamics/src/lib/second.ts'
import { near } from '../support/near.ts'

test('Carnot cycle: efficiency and corners', () => {
  near(carnotEfficiency(600, 300), 0.5)
  const c = carnotCycle(600, 300, 0.2, 2)
  near(c.W / c.Qh, 0.5)
  near(c.Qh, 0.287 * 600 * Math.LN2)
  // p v is the same at both ends of an isotherm
  near(c.corners[0].p * c.corners[0].v, c.corners[1].p * c.corners[1].v)
  near(carnotPath(600, 300, 0.2, 2, 10).length, 40)
  near(carnotCycle(300.0001, 300, 0.2, 2).W, 0, 1e-4)
})

// 1 and 1.5 kJ/K at 600 and 300 K: 420 K, Sgen = ln 0.7 + 1.5 ln 1.4 = 0.14803
test('two bodies coming to one temperature, with equal temperatures as the limit', () => {
  const e = equalise(1, 600, 1.5, 300)
  near(e.Tf, 420)
  near(e.Sgen, 0.14803, 1e-5)
  near([e.Trev, e.Wrev], [395.85, 60.37], 0.01)
  near(equalise(1, 400, 2, 400).Sgen, 0)
  near(approach(1, 600, 1.5, 300, 0.2, 1000).Sgen, e.Sgen, 1e-6)
  near(approach(1, 600, 1.5, 300, 0.2, 0).Sgen, 0)
})

test('exergy of heat, of a flow and of compressed air', () => {
  near(heatExergy(100, 500, 300), 40)
  near(heatExergy(100, 300, 300), 0)
  near(flowExergy(3399.5, 6.7266, 104.9, 0.3672, 298.15), 1398.5, 0.2)
  near(closedExergy(1000, 300, 100, 300), 120.73, 0.05)
  near(closedExergy(100, 300, 100, 300), 0)
})

test('the exergy of the plant adds up to what the fuel gave', () => {
  const p = plant(100, 2000, 600, 320, 298, 0.85)
  near(p.combustion + p.transfer + p.turbine + p.condenser + p.work, 100, 1e-9)
  near(p.work, 0.85 * 100 * (1 - 320 / 600))
  assert.ok(Object.values(p).every((x) => x > 0))
  near(plant(100, 2000, 600, 298, 298, 1).condenser, 0)
})

// Tables for γ = 1.4: M = 2 has A/A* = 1.6875, p/p0 = 0.12780. Shock at M = 2: M2 = 0.57735, p02/p01 = 0.72087
test('isentropic flow and the normal shock', () => {
  near(areaRatio(2, 1.4), 1.6875, 1e-4)
  near(pressureRatio(1, 1.4), 0.52828, 1e-5)
  near(pressureRatio(2, 1.4), 0.1278, 1e-4)
  near(machFromArea(2, 1.4, true), 2.197, 1e-3)
  near(machFromArea(2, 1.4, false), 0.306, 1e-3)
  near(shock(2, 1.4).M2, 0.57735, 1e-5)
  near(shock(2, 1.4).p0, 0.72087, 1e-5)
  near(shock(1, 1.4).p0, 1)
})

test('the regimes of the nozzle, in the order of falling back pressure', () => {
  const run = (pb: number) => nozzle(2, pb, 1.4)
  assert.equal(run(0.97).regime, 'subsonic')
  near(run(1).flow, 0)
  const inside = run(0.7)
  assert.equal(inside.regime, 'shock in the nozzle')
  assert.ok(inside.shockAt! > 0.35 && inside.shockAt! < 1)
  near(inside.at(1).p, 0.7, 1e-6)
  assert.ok(inside.at(inside.shockAt! - 1e-3).M > 1 && inside.at(inside.shockAt! + 1e-3).M < 1)
  assert.equal(run(0.3).regime, 'shock outside (over-expanded)')
  assert.equal(run(run(0.3).pc).regime, 'design')
  assert.equal(run(0.05).regime, 'under-expanded')
  near(run(0.05).at(1).M, machFromArea(2, 1.4, true))
  near(run(0.05).at(0.35).M, 1, 1e-6)
  near(area(0.35, 2), 1)
  near(area(1, 2), 2)
})

test('choked mass flow of air', () => {
  near(chokedFlow(0.001, 500000, 500), 0.904, 1e-3)
})

// Turbine from 1000 K through a ratio of 6 at 85 %: 599.3 K, 659.4 K. Compressor from 300 K: 500.6 and 536 K
test('isentropic efficiency of turbine and compressor, with η = 1 as the limit', () => {
  const t = machine(true, 1000, 6, 0.85)
  near([t.T2s, t.T2], [599.3, 659.4], 0.2)
  near(t.work, 342.3, 0.3)
  const c = machine(false, 300, 6, 0.85)
  near([c.T2s, c.T2], [500.6, 536], 0.2)
  near(machine(true, 1000, 6, 1).sgen, 0)
  near(isentropicT(300, 1), 300)
  near(entropy(250, 1), 0)
})
