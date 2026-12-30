// Spec 06, requirement 10: the charged sphere of the Gauss's law lab
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  enclosedCharge,
  EPS0,
  fieldAt,
  gaussFlux,
  potential,
  radialField,
  totalCharge,
} from '../../electromagnetics/src/lib/gauss.ts'
import { near } from '../support/near.ts'

const PI = Math.PI
// a = 0.1 m, rho = 10 uC/m^3: Q = (4/3) pi 1e-3 1e-5 = 4.18879e-8 C
const [a, rho] = [0.1, 1e-5]
const Q = (4 / 3) * PI * 1e-8

/** Flux of the sphere's field through a sphere of radius R whose centre is a distance d away. */
const flux = (radius: number, R: number, d: number) => gaussFlux(radius, rho, R, d)

test('permittivity and total charge', () => {
  near(EPS0, 8.854e-12, 1e-15)
  near(totalCharge(a, rho), Q, 1e-18)
})

test('the field grows with r inside and is that of a point charge outside', () => {
  // inside: rho r/(3 eps0) = 1e-5 0.05/2.6562e-11 = 18824 V/m
  near(radialField(a, rho, 0.05), 18823.9, 0.5)
  // outside: Q/(4 pi eps0 r^2) at r = 0.2: 9412 V/m
  near(radialField(a, rho, 0.2), Q / (4 * PI * EPS0 * 0.04), 1e-6)
  near(radialField(a, rho, 0.2), 9411.9, 0.5)
  near(radialField(a, rho, 0), 0)
  near(radialField(a, rho, a * (1 - 1e-9)), radialField(a, rho, a * (1 + 1e-9)), 1e-3)
})

test('the potential: rho a^2/(2 eps0) at the centre, Q/(4 pi eps0 r) outside, and E = -dV/dr', () => {
  // 1e-7/1.7708e-11 = 5647 V
  near(potential(a, rho, 0), 5647.2, 0.5)
  near(potential(a, rho, 0.4), Q / (4 * PI * EPS0 * 0.4), 1e-6)
  near(potential(a, rho, a * (1 - 1e-9)), potential(a, rho, a * (1 + 1e-9)), 1e-3)
  const h = 1e-6
  for (const r of [0.03, 0.08, 0.15, 0.5])
    near(-(potential(a, rho, r + h) - potential(a, rho, r - h)) / (2 * h), radialField(a, rho, r), 0.01)
})

test('the field vector is radial, and zero at the centre', () => {
  near(fieldAt(a, rho, [0, 0, 0]), [0, 0, 0])
  // |p| = 0.3 along (2, -1, 2)/3
  const E = radialField(a, rho, 0.3)
  near(fieldAt(a, rho, [0.2, -0.1, 0.2]), [(2 * E) / 3, -E / 3, (2 * E) / 3], 1e-6)
})

test('enclosed charge for concentric, inside, outside and overlapping surfaces', () => {
  near(enclosedCharge(a, rho, 0.05, 0), Q / 8, 1e-18)
  near(enclosedCharge(a, rho, 0.3, 0), Q, 1e-18)
  near(enclosedCharge(a, rho, 0.3, 0.15), Q, 1e-18)
  near(enclosedCharge(a, rho, 0.03, 0.05), Q * 0.027, 1e-18)
  near(enclosedCharge(a, rho, 0.15, 0.5), 0, 1e-18)
  // Two equal spheres a distance a apart share a lens of volume pi (4a + d)(2a - d)^2/12 = 5 pi a^3/12:
  // 5/16 of a sphere
  near(enclosedCharge(a, rho, a, a), (5 * Q) / 16, 1e-18)
  // R = 0.2, d = 0.15: the common plane is at (d^2 + a^2 - R^2)/(2d) = -0.025 m from the charge's centre. Caps of
  // height 0.125 (radius a) and 0.025 (radius R): pi h^2 (3r - h)/3 gives pi (0.002734375 + 0.000359375)/3
  near(enclosedCharge(a, rho, 0.2, 0.15), rho * PI * 0.00103125, 1e-18)
})

test('enclosed charge has no jump where the spheres start or stop overlapping', () => {
  for (const [R, d] of [
    [0.2, 0.3],
    [0.2, 0.1],
    [0.04, 0.06],
    [0.04, 0.14],
  ])
    near(enclosedCharge(a, rho, R, d - 1e-9), enclosedCharge(a, rho, R, d + 1e-9), 1e-14, `R=${R} d=${d}`)
})

// Gauss's law: the flux summed over the surface is the enclosed charge over eps0. The spec gives no tolerance;
// here it is 0.5 % of Q/eps0.

test('flux through a concentric surface is the enclosed charge over eps0', () => {
  // Q/eps0 = 4.18879e-8/8.854e-12 = 4731 V.m
  near(flux(a, 0.15, 0), 4731, 1)
  near(flux(a, 0.05, 0), 4731 / 8, 1)
})

test('flux through a surface off centre is the enclosed charge over eps0', () => {
  const all = Q / EPS0
  // [R, d, share of the charge inside]
  const cases: [number, number, number][] = [
    [0.15, 0.03, 1], // charge wholly inside
    [0.9, 0.5, 1],
    [0.03, 0.05, 0.027], // surface wholly inside the charge
    [0.15, 0.5, 0], // apart
    [0.1, 0.1, 5 / 16], // overlapping
    [0.2, 0.15, (0.00103125 * 3) / 4 / a ** 3], // lens worked above, over (4/3) pi a^3
  ]
  for (const [R, d, inside] of cases) near(flux(a, R, d), inside * all, 0.005 * all, `R=${R} d=${d}`)
})

// Slider settings of the lab (a = 0.02 m, r = 0.5 m, d = 0.48 or 0.52 m): a small charge close to a large
// surface. The readout prints both sides of Gauss's law to 0.1 V.m, so they should agree to better than 1 %.
// Q/eps0 = (4/3) pi 8e-6 1e-5/8.854e-12 = 37.85 V.m

test('flux is Q/eps0 for a small charge just inside a large surface', () => {
  near(flux(0.02, 0.5, 0.48), 37.85, 0.38)
})

test('flux is zero for a small charge just outside a large surface', () => {
  assert.equal(enclosedCharge(0.02, rho, 0.5, 0.52), 0)
  near(flux(0.02, 0.5, 0.52), 0, 0.38)
})
