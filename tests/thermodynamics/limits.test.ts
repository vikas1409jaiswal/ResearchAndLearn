// Spec 15: each lab function has a limiting case. These add to the group tests; the working is beside each
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coil, dewPoint, enthalpy, humidity } from '../../thermodynamics/src/lib/air.ts'
import { burn } from '../../thermodynamics/src/lib/combustion.ts'
import { braytonEfficiency, ottoEfficiency } from '../../thermodynamics/src/lib/cycles.ts'
import {
  fillingT,
  mixedT,
  nozzleSpeed,
  throttleEntropy,
  turbinePower,
} from '../../thermodynamics/src/lib/devices.ts'
import { machine } from '../../thermodynamics/src/lib/efficiency.ts'
import { alpha } from '../../thermodynamics/src/lib/equilibrium.ts'
import { AIR, boundaryWork, process } from '../../thermodynamics/src/lib/gas.ts'
import { turbojet } from '../../thermodynamics/src/lib/jet.ts'
import { areaRatio, pressureRatio, shock } from '../../thermodynamics/src/lib/nozzle.ts'
import { quality, saturatedVolumes } from '../../thermodynamics/src/lib/phase.ts'
import { rankine } from '../../thermodynamics/src/lib/plant.ts'
import { refrigeration } from '../../thermodynamics/src/lib/r134a.ts'
import { carnotCycle, carnotEfficiency, heatExergy } from '../../thermodynamics/src/lib/second.ts'
import { TCRIT } from '../../thermodynamics/src/lib/steam.ts'
import { jouleThomson } from '../../thermodynamics/src/lib/throttle.ts'
import { compressibility } from '../../thermodynamics/src/lib/vdw.ts'
import { near } from '../support/near.ts'

test('phase: the lever rule at its ends, and one volume at the critical point', () => {
  near([quality(0.1, 0.1, 0.9), quality(0.9, 0.1, 0.9)], [0, 1])
  const [vf, vg] = saturatedVolumes(TCRIT)
  near(vf, vg)
  near(vf, 0.003106, 1e-5)
})

// p1 = 500 kPa, V1 = 0.2 m³ to 0.4 m³. Adiabat: p2 = 500·0.5^1.4 = 189.46, W = (100 − 75.786)/0.4 = 60.536 kJ
// Isotherm: Q = W = p1 V1 ln 2 = 69.315 kJ
test('gas processes: no change of volume, constant pressure, isotherm and adiabat', () => {
  const one = { p: 500, V: 0.2, T: (500 * 0.2) / AIR.R }
  near(boundaryWork(one, 1.3, 0.2), 0)
  near(boundaryWork(one, 0, 0.4), 100)
  near(boundaryWork(one, AIR.g, 0.4), 60.536, 1e-3)
  const iso = process(AIR, 1, one, 1, 0.4)
  near([iso.Q, iso.W], [69.315, 69.315], 1e-3)
})

test('van der Waals gas at large volume is an ideal gas', () => {
  near(compressibility(1e5, 1.5), 1, 1e-4)
})

test('control volumes: nothing changes where nothing drives it', () => {
  near(nozzleSpeed(50, 400, 400), 50)
  near(turbinePower(2, 600, 600), 0)
  near(mixedT(2, 350, 0, 900), 350)
  near(throttleEntropy(500, 500), 0)
})

// Nothing added: T1. Empty at first: γ Tin = (1.005/0.718)·300 = 419.916 K. 1 kg at 300 K and 1 kg in: 359.958 K
test('tank temperature against the mass in it', () => {
  near(fillingT(2, 2, 310, 300), 310)
  near(fillingT(1, 0, 300, 300), 419.916, 1e-3)
  near(fillingT(2, 1, 300, 300), 359.958, 1e-3)
  near(fillingT(1e9, 1, 250, 300), 419.916, 1e-3)
})

test('Carnot with no temperature difference or no expansion does no work; a very hot source is all exergy', () => {
  near(carnotEfficiency(300, 300), 0)
  near(carnotCycle(600, 300, 0.2, 1).W, 0)
  near(heatExergy(100, 1e12, 300), 100, 1e-6)
})

test('isentropic flow at rest and at Mach 1', () => {
  near(pressureRatio(0, 1.4), 1)
  near(areaRatio(1, 1.4), 1)
  near(shock(1, 1.4).M2, 1)
})

test('machines and gas cycles with a pressure or compression ratio of one', () => {
  near([machine(true, 1000, 1, 0.85).work, machine(false, 300, 1, 0.85).work], [0, 0])
  near([ottoEfficiency(1), braytonEfficiency(1)], [0, 0])
})

test('Rankine cycle with boiler and condenser at one pressure does no work', () => {
  const c = rankine(0.1, 0.1, 300, 1)
  near([c.wt, c.wp], [0, 0], 1e-3)
})

// Ideal turbojet: the nozzle leaves at T9 = T0·T4/T03, so (Ve² − V0²)/2 = cp (T4 − T03)(1 − T0/T03)
test('turbojet: the gain of kinetic energy is that of the Brayton cycle', () => {
  for (const M0 of [0, 0.8, 2]) {
    const r = turbojet(M0, 12, 1500)
    const T03 = r.stations[2].T
    const gain = 1005 * (1500 - T03) * (1 - 216.65 / T03)
    near((r.Ve ** 2 - r.V0 ** 2) / 2, gain, 1e-6 * gain)
  }
})

test('refrigeration with no temperature lift needs no work', () => {
  near(refrigeration(10, 10, 0, 0, 1).w, 0)
})

// van der Waals at low pressure: μ = (2a/RT − b)/cp. Reduced: a = 3, b = 1/3, R = 8/3, cp = cv + R = 28/3,
// so μ = (9/(4T) − 1/3)·3/28: 0.08482 at T = 2, −0.01161 at T = 10
test('Joule–Thomson coefficient of the thin gas', () => {
  near(jouleThomson(2, 0.01), 0.08482, 1e-3)
  near(jouleThomson(10, 0.01), -0.01161, 2e-4)
})

// Inversion curve at v = 1: T = 6.75·(2/3)² = 3 and p = 8·3/2 − 3 = 9
test('the Joule–Thomson coefficient is zero on the inversion curve', () => {
  near(jouleThomson(3, 9), 0, 1e-4)
})

test('moist air: dry, saturated, and a coil no colder than the air', () => {
  near(humidity(25, 0), 0)
  near(enthalpy(25, 0), 25.15)
  near(dewPoint(25, 1), 25, 1e-6)
  near(coil(25, 1, 25).condensate, 0)
})

// phi = 0.001: about 9520 kmol of air per kmol of CH4, so ΔT ≈ 802300/(9520·29.3) = 2.9 K
test('combustion with endless excess air hardly warms the gas', () => {
  near(burn('CH4', 0.001, 298).Tad, 300.9, 0.3)
})

test('dissociation: complete at no pressure, none at a great pressure', () => {
  near(alpha(298.15, 1e-9), 1, 1e-6)
  near(alpha(298.15, 1e9), 0, 1e-4)
  assert.ok(alpha(400, 1) > alpha(300, 1))
})
