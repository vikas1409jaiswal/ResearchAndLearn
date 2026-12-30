// Spec 16, group B. Expected values are worked by hand.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  couettePoiseuille,
  cylinderFlow,
  element,
  erfc,
  modelSpeeds,
  pelton,
  poiseuille,
  stagnationX,
  stokesFirst,
  stress,
  torricelli,
  traction,
  transport,
  venturi,
} from '../../fluid-mechanics/src/lib/motion.ts'
import { near } from '../support/near.ts'

test('a fluid element: rigid spin, pure strain and the area it keeps', () => {
  // v = x, u = -y is a solid rotation at 1 rad/s
  const spin = element(0, -1, 1)
  near(spin.vorticity, 2)
  near(spin.shear, 0)
  near(spin.move(1, 0, Math.PI / 2), [0, 1], 1e-9)
  // Stretching e: x grows as exp(et) and y falls by the same factor
  const pure = element(0.5, 0, 0)
  near(pure.move(1, 1, 2), [Math.E, 1 / Math.E], 1e-9)
  // Simple shear: x moves by a t y
  near(element(0, 1, 0).move(0, 2, 3), [6, 2], 1e-9)
})

test('cylinder flow is tangent to the surface and tends to the free stream', () => {
  const v = cylinderFlow(2, 1, 5)
  const [u, w] = v(Math.cos(1), Math.sin(1))
  near(u * Math.cos(1) + w * Math.sin(1), 0, 1e-9)
  near(v(1e6, 0), [2, 0], 1e-5)
})

test('the transport theorem: the rate of the system is storage plus net outflow', () => {
  const m = transport(0.5, 1, 0.2)
  near(m.rate, m.storage + m.netOut)
  near((m.system(1e-6) - m.system(0)) / 1e-6, m.rate, 1e-5)
  near(m.system(0), m.control(0))
  // Limit: a uniform, steady property does not change
  near(transport(1, 0, 0).rate, 0)
})

test('Venturi meter and the jet from a tank', () => {
  const r = venturi(0.15, 0.075, 0.02)
  near(r.v1, 1.1318, 1e-3)
  near(r.v2, 4.527, 1e-3)
  near(r.dp, 9607, 3)
  near(torricelli(4, 1).v, 7.672, 1e-3)
  near(torricelli(4, 2).range, 4)
  near(torricelli(4, 4).range, 0)
})

test('Pelton wheel: best at half the jet speed, nothing at the ends', () => {
  const at = (u: number) => pelton(60, 0.05, 180, u)
  near(at(30).eta, 1)
  near(at(0).power, 0)
  near(at(60).power, 0)
  near(pelton(20, 0.05, 90, 0).F, 785.4, 0.1)
})

test('exact solutions of the Navier–Stokes equations', () => {
  const plane = couettePoiseuille(0.005, 0.5, -4000, 0.1)
  // At this gradient the slope at the fixed wall is zero
  near(plane.tau(0), 0, 1e-9)
  near(couettePoiseuille(0.01, 1, 0, 1).q, 0.005)
  const pipe = poiseuille(0.005, 2000, 0.1)
  near(pipe.umax, 0.125)
  near(pipe.mean, 0.0625)
  near(pipe.Q, 4.909e-6, 1e-9)
  near(erfc(0), 1, 2e-7)
  near(erfc(1), 0.157299, 1e-6)
  near(stokesFirst(0, 1, 1e-6, 2), 2, 1e-6)
  assert.equal(stokesFirst(0.01, 0, 1e-6, 2), 0)
})

test('Newtonian stress and the force on a face', () => {
  const s = stress(2, 0.5, [
    [0, 200, 0],
    [0, 0, 0],
    [0, 0, 0],
  ])
  near(s[0][1], 100)
  near(s[1][0], 100)
  near(traction(s, [0, 1, 0]), [100, -2, 0])
})

test('stagnation points and model speeds', () => {
  near(stagnationX(1, 3, 1, true), -1.3981, 1e-4)
  near(stagnationX(5, 10, 0, false), -0.3183, 1e-4)
  const m = modelSpeeds(10, 0.04, 1)
  near(m.froude, 2)
  near(m.reynolds, 250)
})
