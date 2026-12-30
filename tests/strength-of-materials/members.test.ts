// Spec 14, group B: hand-worked values and limiting cases.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { proppedCantilever } from '../../strength-of-materials/src/lib/beam.ts'
import {
  bredt,
  channel,
  curvedSection,
  iShear,
  hookStress,
  shaft,
  skewBending,
} from '../../strength-of-materials/src/lib/members.ts'
import { near } from '../support/near.ts'

test('round shaft', () => {
  const s = shaft({ T: 1e6, D: 50, d: 0, L: 1000, G: 80000 })
  near(s.tauMax, (16 * 1e6) / (Math.PI * 50 ** 3), 1e-9)
  near(s.tauAt(0), 0)
  near(s.twist, 1e9 / (80000 * ((Math.PI * 50 ** 4) / 32)), 1e-12)
})

test('Bredt: a thin round tube agrees with T r / J', () => {
  const r = 50,
    t = 0.5
  const b = bredt({ T: 1e6, area: Math.PI * r * r, t, dsOverT: (2 * Math.PI * r) / t, G: 80000 })
  // limiting case: thin wall, J = 2 pi r^3 t
  near(b.tau, (1e6 * r) / (2 * Math.PI * r ** 3 * t), 1e-9)
  near(b.twistPerLength, 1e6 / (80000 * 2 * Math.PI * r ** 3 * t), 1e-15)
})

test('skew bending', () => {
  const straight = skewBending(1000, 0, 100, 25)
  near([straight.stress(2, 5), straight.neutral], [-20, 0])
  // limiting case: the moment about y bends sideways, neutral axis along y
  near(skewBending(1000, Math.PI / 2, 100, 25).neutral, Math.PI / 2)
  // 45 degrees: tan(beta) = Iz/Iy = 4, and the stress is zero along that line
  const skew = skewBending(1000, Math.PI / 4, 100, 25)
  near(Math.tan(skew.neutral), 4, 1e-9)
  near(skew.stress(4, 1), 0, 1e-9)
})

test('channel: flow is continuous, carries V, and the flange couple gives e', () => {
  const [b, h, tf, tw, V] = [80, 160, 8, 6, 1000]
  const c = channel(b, h, tf, tw)
  near(c.flangeFlow(V, b), c.webFlow(V, h / 2), 1e-9)
  const n = 4000
  let web = 0
  for (let i = 0; i < n; i++) web += c.webFlow(V, -h / 2 + ((i + 0.5) * h) / n) * (h / n)
  near(web, V, 1e-3)
  near(((c.flangeFlow(V, b) * b) / 2) * h, V * c.e, 1e-6)
  // limiting case: no flanges, the shear centre is on the web
  near(channel(0, h, tf, tw).e, 0)
})

test('curved beam: tends to the straight beam as the radius grows', () => {
  const s = curvedSection(50, 50, 40, 40)
  near(s.R, 50 / Math.log(2), 1e-9)
  near(s.rc, 75)
  near(s.I, (40 * 50 ** 3) / 12, 1e-6)
  assert.ok(hookStress(s, 1000, 50).curved > hookStress(s, 1000, 50).straight)
  near(hookStress(s, 1000, s.rc).curved, 0, 1e-9)
  // limiting case: ri >> h
  const flat = curvedSection(5000, 10, 20, 20)
  const q = hookStress(flat, 1000, 5000)
  near(q.curved / q.straight, 1, 2e-3)
})

test('propped cantilever', () => {
  // a prop at the tip under a uniform load takes 3wL/8
  const b = proppedCantilever({ P: 0, a: 1, w: 10, L: 4, EI: 1000 }, 4)
  near([b.R, b.RA, b.MA], [15, 25, -20], 1e-9)
  near([b.deflection(4), b.moment(4), b.shear(0)], [0, 0, 25], 1e-9)
})

test('I-section shear: a rectangle gives 1.5 V/A, and the stress carries the force', () => {
  near(iShear(600, 0, 10, 20, 3, 10), (1.5 * 600) / 200, 1e-9)
  let sum = 0
  const [b, h, tf, tw] = [90, 160, 12, 8]
  for (let i = 0; i < 16000; i++) {
    const y = -80 + (i + 0.5) * 0.01
    sum += iShear(1000, y, b, h, tf, tw) * (Math.abs(y) > 68 ? b : tw) * 0.01
  }
  near(sum, 1000, 0.01)
})
