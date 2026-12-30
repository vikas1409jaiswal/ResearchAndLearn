// Spec 15, requirement 7: steam within 1 % of the steam tables wherever a slider reaches. The sliders reach
// boiler pressures of 1 to 16 MPa, condenser pressures of 0.005 to 0.1 MPa and steam up to 650 °C.
// Table values are IAPWS-IF97 steam tables: T in °C, p in MPa, h in kJ/kg, s in kJ/(kg K), v in m³/kg.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { saturatedVolumes, waterState } from '../../thermodynamics/src/lib/phase.ts'
import {
  Psat,
  Tsat,
  hf,
  hg,
  liquid,
  sf,
  sg,
  steamT,
  superheat,
  vapour,
} from '../../thermodynamics/src/lib/steam.ts'
import { near } from '../support/near.ts'

const close = (actual: number, table: number, what: string) => near(actual, table, 0.01 * table, `${what}:`)

// [p, Tsat, hf, hg, sf, sg], from the lowest condenser pressure to the highest boiler pressure
const BY_PRESSURE = [
  [0.005, 32.87, 137.75, 2560.7, 0.4762, 8.3938],
  [0.01, 45.81, 191.81, 2583.9, 0.6492, 8.1488],
  [0.05, 81.32, 340.54, 2645.2, 1.0912, 7.5931],
  [0.1, 99.61, 417.5, 2674.9, 1.3028, 7.3588],
  [0.2, 120.21, 504.7, 2706.2, 1.5302, 7.1269],
  [1, 179.88, 762.51, 2777.1, 2.1381, 6.585],
  [2, 212.38, 908.5, 2798.3, 2.4468, 6.339],
  [6, 275.59, 1213.8, 2784.6, 3.0278, 5.8901],
  [8, 295.01, 1317.1, 2758.7, 3.2077, 5.7448],
  [10, 311.0, 1408.1, 2725.5, 3.3603, 5.6159],
  [12, 324.68, 1491.5, 2685.4, 3.4967, 5.4939],
  [14, 336.67, 1571.0, 2638.7, 3.6232, 5.3728],
  [16, 347.36, 1649.7, 2580.8, 3.7457, 5.2463],
]

test('saturation at the pressures the sliders reach', () => {
  for (const [p, T, f, g, s1, s2] of BY_PRESSURE) {
    const Ts = Tsat(p)
    close(Ts, T, `Tsat(${p})`)
    close(hf(Ts), f, `hf at ${p} MPa`)
    close(hg(Ts), g, `hg at ${p} MPa`)
    close(sf(Ts), s1, `sf at ${p} MPa`)
    close(sg(Ts), s2, `sg at ${p} MPa`)
  }
})

// [p, T, h, s]
const SUPERHEATED = [
  [0.1, 200, 2875.5, 7.8356],
  [0.2, 300, 3072.1, 7.8941],
  [0.5, 400, 3272.4, 7.7956],
  [1, 200, 2828.3, 6.6956],
  [1, 500, 3479.1, 7.7642],
  [2, 250, 2903.3, 6.5475],
  [2, 600, 3690.7, 7.7043],
  [4, 300, 2961.7, 6.3639],
  [6, 300, 2885.5, 6.0703],
  [6, 600, 3658.7, 7.1693],
  [8, 300, 2786.5, 5.7937],
  [8, 600, 3642.4, 7.0221],
  [10, 325, 2810.3, 5.7596],
  [10, 500, 3375.1, 6.5995],
  [12.5, 350, 2826.6, 5.713],
  [12.5, 400, 3040.0, 6.0433],
  [15, 350, 2693.1, 5.4437],
  [15, 400, 2975.7, 5.8819],
  [15, 500, 3310.8, 6.348],
  [15, 650, 3712.1, 6.8233],
]

test('superheated steam over the slider ranges, near saturation too', () => {
  for (const [p, T, h, s] of SUPERHEATED) {
    close(superheat(p, T).h, h, `h at ${p} MPa, ${T} °C`)
    close(superheat(p, T).s, s, `s at ${p} MPa, ${T} °C`)
  }
})

// At constant pressure dh = T ds, so over 1 K the change of h is T (mid-interval, K) times that of s
test('h and s of superheated steam obey dh = T ds over the whole slider range', () => {
  for (const p of [0.005, 0.1, 1, 4, 8, 12, 15, 16])
    for (let T = Math.ceil(Tsat(p)) + 1; T < 650; T += 10) {
      const a = superheat(p, T),
        b = superheat(p, T + 1)
      assert.ok(b.h > a.h, `h does not rise at ${p} MPa, ${T} °C`)
      near((b.h - a.h) / (b.s - a.s), T + 0.5 + 273.15, 1, `dh/ds at ${p} MPa, ${T} °C:`)
    }
})

// The verification values printed with IAPWS-IF97 for regions 1 and 2: [p, T in K, v, h, s]
test('the region equations reproduce the check values of IF97', () => {
  const one = liquid(3, 300 - 273.15)
  near([one.v, one.h, one.s], [0.00100215168, 115.331273, 0.392294792], 1e-6)
  const hot = liquid(3, 500 - 273.15)
  near([hot.v, hot.h, hot.s], [0.001202418, 975.542239, 2.58041912], 1e-6)
  const two = vapour(0.0035, 700 - 273.15)
  near([two.h, two.s], [3335.68375, 10.1749996], 1e-5)
  near(two.v, 92.3015898, 1e-5)
})

test('volumes of saturated and superheated water, as the p–v–T surface draws them', () => {
  // [T, vf, vg]
  for (const [T, vf, vg] of [
    [20, 0.001002, 57.76],
    [200, 0.001157, 0.12721],
    [300, 0.001404, 0.021659],
    [350, 0.001741, 0.008806],
    [360, 0.001895, 0.006949],
  ]) {
    const [a, b] = saturatedVolumes(T)
    close(a, vf, `vf at ${T} °C`)
    close(b, vg, `vg at ${T} °C`)
  }
  close(vapour(0.1, 200).v, 2.1724, 'v at 0.1 MPa, 200 °C')
  close(vapour(10, 500).v, 0.032811, 'v at 10 MPa, 500 °C')
})

test('temperature found back from h or s, and from the h of compressed water', () => {
  close(steamT(8, 'h', 3139.4), 400, 'T from h')
  close(steamT(4, 's', 7.0922), 500, 'T from s')
  close(waterState(10, 426.6).T, 100, 'T of water at 10 MPa')
})

test('saturation pressure at the ends of the air and coil sliders', () => {
  // kPa at 2, 10, 30 and 45 °C
  for (const [T, kPa] of [
    [2, 0.706],
    [10, 1.2282],
    [30, 4.247],
    [45, 9.5953],
  ])
    close(Psat(T) * 1000, kPa, `Psat(${T})`)
})

test('no step where the saturation line passes from the equations to the tables at 350 °C', () => {
  for (const property of [hf, hg, sf, sg]) near(property(350.001), property(350), 0.002 * property(350))
})
