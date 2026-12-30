import { test } from 'node:test'
import {
  boxInertia,
  crankSlider,
  doubleEnergy,
  doubleStep,
  eulerStep,
  foucault,
  freeResponse,
  magnification,
  roll,
  rotate,
  seenFrom,
  sphericalStep,
  spinInvariants,
} from '../../engineering-mechanics/src/lib/rigid.ts'
import { near } from '../support/near.ts'

test('at top dead centre the slider rests, with acceleration −rω²(1 + r/l)', () => {
  const s = crankSlider(0.1, 0.4, 10, 0)
  near(s.v, 0)
  near(s.a, -12.5, 1e-4)
})

test('the velocity of the slider relative to the pin is at right angles to the rod', () => {
  const s = crankSlider(0.1, 0.3, 7, 1.1)
  near(s.vRel[0] * (s.x - s.pin[0]) + s.vRel[1] * -s.pin[1], 0)
})

test('a disc rolls at two thirds of g sin θ, and slips on a smooth slope', () => {
  near(roll(0.5, 1, 0.5, 9.81).a, (2 / 3) * 9.81 * Math.sin(0.5))
  near(roll(0.5, 0, 0.5, 9.81).a, 9.81 * Math.sin(0.5))
  near(roll(0.5, 0, 0.5, 9.81).spin, 0)
})

test('slow forcing gives the static deflection, resonance 1/2ζ', () => {
  near(magnification(0, 0.1), 1)
  near(magnification(1, 0.1), 5)
  near(freeResponse(0, 20, 0.15), 1)
  near(freeResponse(0, 20, 2), 1)
})

test('a turned observer and a Foucault pendulum on still ground', () => {
  near(seenFrom([1, 0, 0], Math.PI / 2), [0, -1, 0])
  near(foucault(1, 2, 3, 0), [2 * Math.cos(3), 0])
})

test('free rotation keeps energy and angular momentum', () => {
  const I = boxInertia(1, [3, 2, 1])
  let s = [0.1, 4, 0.1, 1, 0, 0, 0]
  const before = spinInvariants(s, I)
  for (let i = 0; i < 4000; i++) s = eulerStep(s, I, 0.005)
  near(spinInvariants(s, I).energy, before.energy, 1e-5)
  near(spinInvariants(s, I).momentum, before.momentum, 1e-5)
})

test('both pendulums keep their energy', () => {
  let d = [2, 2.5, 0, 0]
  const e = doubleEnergy(d, 1, 9.81)
  for (let i = 0; i < 5000; i++) d = doubleStep(d, 1, 9.81, 0.002)
  near(doubleEnergy(d, 1, 9.81), e, 1e-4)
  let s = [1, 0, 0, 0, 1, 0]
  const energy = ([, , z, u, v, w]: number[]) => (u * u + v * v + w * w) / 2 + 9.81 * z
  const before = energy(s)
  for (let i = 0; i < 5000; i++) s = sphericalStep(s, 1, 9.81, 0.002)
  near(energy(s), before, 1e-4)
  near(Math.hypot(s[0], s[1], s[2]), 1)
})

test('in free rotation the angular momentum keeps its direction as seen from the ground', () => {
  const I = boxInertia(1, [3, 2, 1])
  let s = [0.1, 4, 0.1, 1, 0, 0, 0]
  const momentum = () => rotate([I[0] * s[0], I[1] * s[1], I[2] * s[2]], s.slice(3))
  const before = momentum()
  for (let i = 0; i < 4000; i++) s = eulerStep(s, I, 0.005)
  near(momentum(), before, 1e-5)
})
