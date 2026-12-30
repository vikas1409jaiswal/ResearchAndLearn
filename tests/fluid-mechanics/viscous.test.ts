// Spec 16, group C. Expected values are worked by hand or taken from standard tables.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  blasius,
  boundaryLayer,
  fluctuation,
  flowFor,
  friction,
  headLoss,
  joukowski,
  mixingStress,
  parallel,
  pipeProfile,
  plateCf,
  sphereCd,
  stokesSphere,
  terminal,
  wallLaw,
  wing,
} from '../../fluid-mechanics/src/lib/viscous.ts'
import { near } from '../support/near.ts'

test('friction factor: laminar, and Colebrook against the Moody chart', () => {
  near(friction(1600, 0), 0.04)
  near(friction(318000, 0.001), 0.0206, 2e-4)
})

test('pipe profiles carry the mean speed', () => {
  for (const laminar of [true, false]) {
    let flux = 0
    const n = 20000
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n
      flux += pipeProfile(s, laminar) * 2 * s * (1 / n)
    }
    near(flux, 1, 1e-3)
  }
})

test('pipes side by side share the flow and lose the same head', () => {
  const r = parallel(0.05, [0.15, 200], [0.15, 200], 0.00015)
  near(r.Q1, 0.025, 1e-6)
  near(r.Q1 + r.Q2, 0.05, 1e-6)
  near(headLoss(r.Q1, 0.15, 200, 0.00015), r.h, 1e-5)
  near(flowFor(r.h, 0.15, 200, 0.00015), r.Q1, 1e-6)
})

test('flat plate: Blasius values', () => {
  near(blasius.fp[491], 0.99, 1e-3)
  const bl = boundaryLayer(10, 1.5e-5)
  near(bl.delta(0.5) * 1000, 4.25, 0.01)
  near(bl.profile(0, true), 0)
  near(bl.profile(1, true), 1)
  near(plateCf(1e5), 0.0042, 1e-5)
  assert.equal(bl.delta(0), 0)
})

test('wall law, mixing length and fluctuations with no mean', () => {
  near(wallLaw(5), 5)
  near(wallLaw(10.799), wallLaw(10.801), 0.01)
  // very lossy pipes still share the whole flow, and the sphere shows the drag crisis
  const lossy = parallel(0.15, [0.05, 500], [0.05, 500], 0.00015)
  near(lossy.Q1 + lossy.Q2, 0.15, 1e-6)
  near(sphereCd(4e5), 0.1)
  assert.ok(sphereCd(2e5) > 0.4)
  near(sphereCd(1e-8) * 1e-8, 24, 0.01)
  near(wallLaw(1000), 21.85, 0.01)
  near(mixingStress(1000, 0.01, 25), 10.51, 0.01)
  let sum = 0
  const n = 4000
  for (let i = 0; i < n; i++) sum += fluctuation(0, 0, 0, (i / n) * 200 * Math.PI, 1, 0.2)[0]
  near(sum / n, 0, 2e-3)
  near(fluctuation(1, 2, 3, 4, 1, 0), [0, 0, 0])
})

test('sphere: Stokes limit and terminal speed', () => {
  near(sphereCd(0.001) / 24000, 1, 0.01)
  near(terminal(20e-6, 2650, 1000, 1e-6), 3.6e-4, 1e-5)
  near(terminal(0.01, 500, 1000, 1e-6), 0)
  near(stokesSphere(1, 0, 1, 1), [0, 0])
  near(stokesSphere(1e7, 0, 1, 1), [1, 0], 1e-6)
})

test('airfoil: thin-aerofoil slope, and the finite wing', () => {
  // A thin uncambered section: C_L close to 2π α
  const a = joukowski(5, 0.02, 0)
  near(a.CL, 2 * Math.PI * ((5 * Math.PI) / 180), 0.03)
  near(joukowski(0, 0.1, 0).CL, 0)
  const w = wing(0.9, 7)
  near(w.CL, 0.7)
  near(w.CDi, 0.0223, 1e-4)
})

test('near a wall the Reynolds stress of the fluctuations is positive', () => {
  let sum = 0
  const n = 4000
  for (let i = 0; i < n; i++) {
    const [u, , w] = fluctuation(0, 0, 0, (i / n) * 200 * Math.PI, 1, 0.2)
    sum += u * w
  }
  assert.ok(-sum / n > 0)
})
