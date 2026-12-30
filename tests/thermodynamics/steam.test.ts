// Expected values are from the steam tables (IAPWS-IF97), not from the code
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  Psat,
  Tsat,
  cpSteam,
  hf,
  hfg,
  hg,
  sf,
  sfg,
  sg,
  superheat,
} from '../../thermodynamics/src/lib/steam.ts'
import { near } from '../support/near.ts'

/** Spec 15: properties are within 1 % of the steam tables. */
const close = (actual: number, table: number, what: string) => near(actual, table, 0.01 * table, `${what}:`)
/** A secant slope depends on where it ends, so cp is compared more loosely. */
const roughly = (actual: number, table: number, what: string) => near(actual, table, 0.03 * table, `${what}:`)

test('saturation line: 100 °C at 1 atm, and the check values of IF97', () => {
  near(Tsat(0.101325), 100, 0.05)
  near(Psat(100), 0.1014, 1e-4)
  const line = [
    [0.1, 372.755919],
    [1, 453.035632],
    [10, 584.149488],
  ]
  for (const [p, kelvin] of line) near(Tsat(p) + 273.15, kelvin, 1e-5)
  const pressures = [
    [300, 0.00353658941],
    [500, 2.63889776],
    [600, 12.3443146],
  ]
  for (const [kelvin, p] of pressures) near(Psat(kelvin - 273.15) / p, 1, 1e-7)
})

test('saturation temperature and pressure are inverse functions', () => {
  for (const T of [5, 50, 150, 250, 350]) near(Tsat(Psat(T)), T, 1e-6)
})

// T in °C; h in kJ/kg; s in kJ/(kg K)
const saturated = [
  { T: 25, hf: 104.8, hfg: 2441.7, sf: 0.3672, sg: 8.5567 },
  { T: 50, hf: 209.3, hfg: 2382.0, sf: 0.7038, sg: 8.0748 },
  { T: 100, hf: 419.1, hfg: 2256.5, sf: 1.307, sg: 7.3541 },
  { T: 150, hf: 632.2, hfg: 2113.8, sf: 1.8418, sg: 6.8371 },
  { T: 200, hf: 852.3, hfg: 1939.8, sf: 2.3305, sg: 6.4302 },
  { T: 250, hf: 1085.7, hfg: 1715.3, sf: 2.7935, sg: 6.0721 },
  { T: 300, hf: 1344.8, hfg: 1404.8, sf: 3.2552, sg: 5.7059 },
  { T: 350, hf: 1670.9, hfg: 892.7, sf: 3.7788, sg: 5.211 },
]
for (const row of saturated)
  test(`saturated water and steam at ${row.T} °C`, () => {
    close(hf(row.T), row.hf, 'hf')
    close(hfg(row.T), row.hfg, 'hfg')
    close(hg(row.T), row.hf + row.hfg, 'hg')
    close(sf(row.T), row.sf, 'sf')
    close(sfg(row.T), row.sg - row.sf, 'sfg')
    close(sg(row.T), row.sg, 'sg')
  })

test('limits: liquid at 0 °C is the zero point, and nothing evaporates at the critical point', () => {
  near([hf(0), sf(0)], [0, 0])
  near([hfg(373.95), sfg(373.95), hfg(380)], [0, 0, 0])
})

const superheated = [
  { p: 0.01, T: 100, h: 2687.5, s: 8.4489 },
  { p: 1, T: 300, h: 3051.6, s: 7.1246 },
  { p: 8, T: 500, h: 3399.5, s: 6.7266 },
  { p: 10, T: 400, h: 3097.4, s: 6.2141 },
  { p: 15, T: 600, h: 3583.1, s: 6.6797 },
]
for (const { p, T, h, s } of superheated)
  test(`superheated steam at ${p} MPa and ${T} °C`, () => {
    const steam = superheat(p, T)
    close(steam.h, h, 'h')
    close(steam.s, s, 's')
  })

// The states where the earlier fit was 5 % and 12 % low, and saturated water near the critical point
test('superheated steam at 400 °C and 15 or 20 MPa', () => {
  close(superheat(15, 400).h, 2975.7, 'h at 15 MPa')
  close(superheat(20, 400).h, 2816.9, 'h at 20 MPa')
})

test('saturated water at 360 and 370 °C', () => {
  close(hf(360), 1761.5, 'hf at 360 °C')
  close(hg(360), 2481.0, 'hg at 360 °C')
  close(hf(370), 1891.2, 'hf at 370 °C')
  close(hg(370), 2334.5, 'hg at 370 °C')
})

test('superheated steam starts from saturated vapour', () => {
  const T = Tsat(2)
  const { h, s } = superheat(2, T)
  near([h, s], [hg(T), sg(T)])
})

test('cp of steam is the mean slope of h from saturation', () => {
  roughly(cpSteam(1), (3051.6 - 2777.1) / (300 - 179.9), 'cp at 1 MPa')
  roughly(cpSteam(10), (3375.1 - 2725.5) / (500 - 311), 'cp at 10 MPa')
})

test('the tolerance is one per cent, not more', () => {
  assert.throws(() => close(1.02, 1, 'x'))
})
