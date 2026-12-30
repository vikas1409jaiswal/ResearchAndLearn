// Expected values are worked by hand or taken from the steam tables
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  airCycle,
  airPath,
  braytonEfficiency,
  dieselEfficiency,
  ottoEfficiency,
} from '../../thermodynamics/src/lib/cycles.ts'
import { turbojet } from '../../thermodynamics/src/lib/jet.ts'
import {
  atPressure,
  expand,
  heating,
  liquidAt,
  pumped,
  rankine,
  reheatRegen,
} from '../../thermodynamics/src/lib/plant.ts'
import { hLiquid, hVapour, pSat, refrigeration } from '../../thermodynamics/src/lib/r134a.ts'
import { near } from '../support/near.ts'

// r = 8: 0.5647. r = 18, cut 2: 0.6316. r_p = 8: 0.4479
test('air-standard efficiencies, and the cycles give the same', () => {
  near(ottoEfficiency(8), 0.5647, 1e-4)
  near(dieselEfficiency(18, 2), 0.6316, 1e-4)
  near(braytonEfficiency(8), 0.448, 1e-4)
  near(airCycle('otto', 8, 1800).eta, ottoEfficiency(8), 1e-9)
  near(airCycle('diesel', 18, 2).eta, dieselEfficiency(18, 2), 1e-9)
  near(airCycle('brayton', 8, 1400).eta, braytonEfficiency(8), 1e-9)
  near(dieselEfficiency(18, 1.000001), ottoEfficiency(18), 1e-5)
  near(airPath('otto', 8, 1800, 5).length, 20)
  near(airCycle('otto', 8, 1800).corners[1].T, 689.2, 0.1)
})

// Ideal cycle 8 MPa, 500 °C, 10 kPa: h1 = 3399.5, x2 = 0.8104, h2 = 2130, wp = 8, efficiency 39.4 %
test('Rankine cycle against the tables', () => {
  const c = rankine(8, 0.01, 500, 1)
  near(c.states[0].h, 3399.5, 1)
  near(c.states[1].x, 0.8104, 0.001)
  near(c.states[1].h, 2130.4, 1.5)
  near(c.wp, 7.99, 1e-6)
  near(c.eta, 0.3942, 0.001)
  assert.ok(rankine(8, 0.01, 500, 0.85).eta < c.eta)
  near(atPressure(1, 'h', liquidAt(1).h).x, 0)
  near(expand(c.states[0], 0.01, 0).h, c.states[0].h, 1e-3)
  near(pumped(liquidAt(0.01), 10).h - liquidAt(0.01).h, 9.99)
  assert.ok(heating(8, 50, 500).at(-1)![1] === 500)
})

test('reheat and regeneration, with neither as the simple cycle', () => {
  const o = { pb: 12, pm: 2, pc: 0.01, Tt: 520, eta: 1 }
  near(reheatRegen(o, false, false).eta, rankine(12, 0.01, 520, 1).eta, 1e-4)
  const both = reheatRegen(o, true, true)
  assert.ok(both.y > 0.1 && both.y < 0.35)
  assert.ok(reheatRegen(o, false, true).eta > reheatRegen(o, false, false).eta)
  near(both.y * both.two.h + (1 - both.y) * both.six.h, both.seven.h, 1e-9)
})

test('turbojet stations and limits', () => {
  const r = turbojet(0.8, 12, 1500)
  near(r.stations[1].T, 244.4, 0.1)
  near(r.stations[2].T, 497.2, 0.2)
  near(r.stations[4].T, 1247.2, 0.3)
  near(r.F, r.Ve - r.V0)
  near(turbojet(0, 12, 1500).etaP, 0)
  assert.equal(turbojet(2.5, 40, 1000).ok, false)
})

test('R-134a model and the refrigeration cycle', () => {
  near(pSat(0), 292.8, 1e-6)
  near(hVapour(0) - hLiquid(0), 198.6 * 1, 1e-9)
  const c = refrigeration(-10, 40, 0, 0, 1)
  near(c.h4, c.h3)
  near(c.qH, c.qL + c.w, 1e-9)
  assert.ok(c.COP < c.carnot)
  assert.ok(refrigeration(-10, 40, 0, 5, 1).qL > c.qL)
})
