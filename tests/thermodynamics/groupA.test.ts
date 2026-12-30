// Expected values are worked by hand or taken from the steam tables
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  filledT,
  mixedT,
  streamEntropy,
  nozzleSpeed,
  tankMass,
  throttleEntropy,
  turbinePower,
} from '../../thermodynamics/src/lib/devices.ts'
import { AIR, boundaryWork, cvOf, polytropicHeat, process } from '../../thermodynamics/src/lib/gas.ts'
import {
  isotherm,
  phaseRule,
  quality,
  saturatedVolumes,
  waterState,
} from '../../thermodynamics/src/lib/phase.ts'
import { compressibility, maxwell, pressure, spinodals } from '../../thermodynamics/src/lib/vdw.ts'
import { near } from '../support/near.ts'

test('saturated volumes at 100 °C are those of the steam tables', () => {
  const [vf, vg] = saturatedVolumes(100)
  near(vf, 0.001043, 2e-6)
  near(vg, 1.6719, 0.002)
})

test('water at 1 MPa: liquid, mixture and vapour', () => {
  const wet = waterState(1, 762.5 + 0.5 * 2014.6)
  near(wet.x, 0.5, 0.002)
  near(wet.T, 179.9, 0.05)
  assert.equal(wet.phase, 'saturated mixture')
  near(waterState(1, 419.8).T, 100, 0.3)
  near(waterState(1, 3051.6).T, 300, 0.3)
  near(waterState(1, 3051.6).v, 0.25799, 3e-4)
})

test('lever rule and phase rule', () => {
  near(quality(0.5, 0.1, 0.9), 0.5)
  assert.deepEqual([phaseRule(1, 1), phaseRule(1, 2), phaseRule(1, 3), phaseRule(3, 1, 1)], [2, 1, 0, 3])
})

test('an isotherm runs from small to large volume and ends at the pressure limit', () => {
  for (const T of [60, 200, 360, 450]) {
    const line = isotherm(T)
    assert.equal(line.length, 48)
    for (let i = 1; i < line.length; i++) assert.ok(line[i][0] >= line[i - 1][0] - 1e-9, `T=${T} i=${i}`)
  }
})

// Isothermal: 100 kPa · 1 m³ · ln 2 = 69.31 kJ. n = 2: (100 − 25·2)/1 = 50 kJ
test('boundary work, with the isothermal limit', () => {
  const one = { p: 100, V: 1, T: 100 / AIR.R }
  near(boundaryWork(one, 1, 2), 69.3147, 1e-3)
  near(boundaryWork(one, 2, 2), 50)
  near(boundaryWork(one, 1.000001, 2), 69.3147, 1e-3)
})

test('a process obeys the first law, and the adiabat takes no heat', () => {
  const one = { p: 500, V: 0.2, T: (500 * 0.2) / AIR.R }
  near(process(AIR, 1, one, AIR.g, 0.4).Q, 0, 1e-9)
  near(process(AIR, 1, one, Infinity, 1000).W, 0)
  near(process(AIR, 1, one, 0, 0.4).Q, 3.5 * 100, 1e-9)
  near(polytropicHeat(AIR, 0), 3.5 * AIR.R, 1e-9)
  near(polytropicHeat(AIR, AIR.g), 0)
  near(cvOf(AIR), 0.7175, 1e-9)
})

// At T_r = 0.9 the tables of the van der Waals fluid give p = 0.6470, v_f = 0.6034, v_g = 2.3488
test('Maxwell construction, and the critical point as its limit', () => {
  const sat = maxwell(0.9)!
  near([sat.p, sat.vf, sat.vg], [0.647, 0.6034, 2.3488], 1e-3)
  const near1 = maxwell(0.999)!
  near(near1.p, 0.996, 2e-3)
  assert.equal(maxwell(1), null)
  near(pressure(1, 1), 1)
  near(compressibility(1, 1), 0.375)
  near(pressure(1.2, 0.9), sat.p)
  const [a, b] = spinodals(0.9)
  assert.ok(sat.vf < a && a < 1 && 1 < b && b < sat.vg)
})

// Nozzle: √(2·1005·100) = 448.3 m/s. Filling an empty tank: γ Tin = 420 K
test('steady devices and tank filling', () => {
  near(nozzleSpeed(0, 500, 400), 448.33, 0.01)
  near(turbinePower(2, 800, 600), 402)
  near(mixedT(1, 300, 3, 500), 450)
  near(streamEntropy(1, 300, 1, 300), 0)
  assert.ok(streamEntropy(1, 300, 1, 600) > 0)
  near(throttleEntropy(1000, 500), 0.287 * Math.LN2)
  near(filledT(0, 1, 300, 300), 300 * (1.005 / 0.718), 1e-9)
  near(filledT(1, 1, 300, 350), 300)
  near(tankMass(1, 1, 300), 11.614, 1e-3)
})
