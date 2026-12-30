// A sphere of radius a with a uniform volume charge density, centred at the origin, in free space.
// SI units: lengths in m, charge density in C/m³, E in V/m, V in volts.
import { length, scale, type Vec3 } from '@shared/three/math/vec'

export const EPS0 = 8.854e-12

export const totalCharge = (a: number, rho: number): number => (4 / 3) * Math.PI * a ** 3 * rho

/** Radial field at distance r from the centre of the charged sphere. */
export const radialField = (a: number, rho: number, r: number): number =>
  r < a ? (rho * r) / (3 * EPS0) : (rho * a ** 3) / (3 * EPS0 * r * r)

/** Potential at distance r, zero at infinity. */
export const potential = (a: number, rho: number, r: number): number =>
  r < a ? (rho / (6 * EPS0)) * (3 * a * a - r * r) : (rho * a ** 3) / (3 * EPS0 * r)

/** The field as a vector at the point p. */
export function fieldAt(a: number, rho: number, p: Vec3): Vec3 {
  const r = length(p)
  return r === 0 ? [0, 0, 0] : scale(p, radialField(a, rho, r) / r)
}

/**
 * Outward flux of the field through a sphere of radius R whose centre is a distance d from that of the charged
 * sphere, added up numerically. The field is the same all round the line joining the centres, so rings about
 * that line are enough: u is the cosine of the angle from it.
 */
export function gaussFlux(a: number, rho: number, R: number, d: number, rings = 20000): number {
  let sum = 0
  for (let i = 0; i < rings; i++) {
    const u = -1 + (2 * (i + 0.5)) / rings
    // Distance of the ring from the centre of the charge, and the share of the field that points out of it
    const r = Math.sqrt(d * d + R * R + 2 * d * R * u)
    if (r > 0) sum += (radialField(a, rho, r) * (R + d * u)) / r
  }
  return (2 * Math.PI * R * R * sum * 2) / rings
}

/** Charge inside a sphere of radius R whose centre is a distance d from that of the charged sphere. */
export function enclosedCharge(a: number, rho: number, R: number, d: number): number {
  if (d >= a + R) return 0
  if (d <= Math.abs(a - R)) return totalCharge(Math.min(a, R), rho)
  // Volume common to two spheres (the lens between them)
  const volume = (Math.PI * (a + R - d) ** 2 * (d * d + 2 * d * (a + R) - 3 * (a - R) ** 2)) / (12 * d)
  return rho * volume
}
