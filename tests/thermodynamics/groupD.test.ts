// Expected values are worked by hand or taken from standard tables
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coil, dewPoint, enthalpy, humidity, saturation, wetBulb } from '../../thermodynamics/src/lib/air.ts'
import { burn, sensible } from '../../thermodynamics/src/lib/combustion.ts'
import { Kp, alpha, gibbs, moleFractionNO2 } from '../../thermodynamics/src/lib/equilibrium.ts'
import { SPECIES, bounce, mixingEntropy, mixture } from '../../thermodynamics/src/lib/mixtures.ts'
import { clapeyron, fromSV, maxwellPair, V0 } from '../../thermodynamics/src/lib/relations.ts'
import {
  atEnthalpy,
  enthalpy as hv,
  inversionT,
  jouleThomson,
  volume,
} from '../../thermodynamics/src/lib/throttle.ts'
import { near } from '../support/near.ts'

test('the Maxwell relation from u(s, v), and the reference state', () => {
  near(fromSV(0, V0).T, 300, 1e-9)
  near(fromSV(0, V0).p, 100, 1e-9)
  for (const [s, v] of [
    [0, 1],
    [0.3, 0.7],
    [-0.4, 1.5],
  ]) {
    const m = maxwellPair(s, v)
    near(m.dTdv / m.minusDpds, 1, 1e-6)
  }
  // Water at 100 °C: 2256.4 / (373.15 × 1.6709) = 3.619 kPa/K
  near(clapeyron(2256.4, 373.15, 1.6709), 3.619, 0.001)
})

test('throttling a van der Waals gas', () => {
  near(volume(1, 1), 1, 2e-2)
  near(inversionT(1e9), 6.75, 1e-6)
  // The outlet has the inlet enthalpy
  const h = hv(2, volume(2, 4))
  const out = atEnthalpy(h, 0.2)
  near(hv(out.T, volume(out.T, 0.2)), h, 1e-6)
  assert.ok(out.T < 2)
  assert.ok(jouleThomson(2, 1) > 0)
  assert.ok(jouleThomson(8, 1) < 0)
  // A cold, dense inlet throttled far down ends as a mixture
  const wet = atEnthalpy(hv(1.05, volume(1.05, 4)), 0.1)
  assert.ok(wet.x !== null && wet.x > 0 && wet.x < 1)
})

// 50/50: R ln 2 = 5.763
test('mixtures, with the pure gas as the limit', () => {
  near(mixingEntropy(0.5), 5.763, 1e-3)
  near([mixingEntropy(0), mixingEntropy(1)], [0, 0])
  near(mixture(SPECIES.O2, SPECIES.N2, 0.21).M, 28.85, 0.01)
  near(mixture(SPECIES.O2, SPECIES.N2, 1).cp, 0.918, 1e-9)
  near([bounce(0.2, 0.5, 1), bounce(0.8, 0.5, 1), bounce(0.2, -0.5, 1)], [0.7, 0.7, 0.3], 1e-9)
})

// 25 °C, 50 %: pv = 1.585 kPa, ω = 9.88 g/kg, dew point 13.9 °C, wet bulb 17.9 °C
test('moist air against the psychrometric chart', () => {
  near(saturation(25), 3.17, 0.01)
  near(humidity(25, 0.5) * 1000, 9.88, 0.05)
  near(dewPoint(25, 0.5), 13.86, 0.1)
  near(wetBulb(25, 0.5), 17.9, 0.2)
  near(wetBulb(25, 1), 25, 1e-4)
  near(enthalpy(25, humidity(25, 0.5)), 50.3, 0.3)
  near(coil(25, 0.5, 20).condensate, 0)
  assert.ok(coil(30, 0.5, 10).condensate > 0)
})

test('combustion of methane', () => {
  const r = burn('CH4', 1, 298)
  near(r.afr, 17.2, 0.1)
  near(r.Tad, 2330, 20)
  near([r.products.CO2, r.products.H2O, r.products.O2], [1, 2, 0])
  assert.ok(burn('CH4', 0.5, 298).Tad < r.Tad)
  assert.ok(burn('CH4', 1, 600).Tad > r.Tad)
  near(sensible('N2', 298), 0)
})

test('equilibrium is the minimum of the Gibbs function', () => {
  near(Kp(298.15), 0.148, 1e-9)
  for (const [T, P] of [
    [298.15, 1],
    [350, 0.5],
    [400, 5],
  ]) {
    const a = alpha(T, P)
    assert.ok(gibbs(a, T, P) < gibbs(a - 0.01, T, P))
    assert.ok(gibbs(a, T, P) < gibbs(a + 0.01, T, P))
    const y = moleFractionNO2(a)
    near((y * y * P) / (1 - y), Kp(T), 1e-9 * Kp(T) + 1e-9)
  }
  near(gibbs(0, 300, 1), 0)
})
