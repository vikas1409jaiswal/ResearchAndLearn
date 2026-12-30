// Steady radial conduction through insulation on a long cylinder (per metre of length) or on a sphere.
// SI units: radii in m, conductivity k in W/m·K, film coefficient h in W/m²K, resistances in m·K/W or K/W.

export type Shape = 'cylinder' | 'sphere'

/** Conduction resistance of the layer from r1 to r2. */
export const conductionResistance = (shape: Shape, r1: number, r2: number, k: number): number =>
  shape === 'cylinder' ? Math.log(r2 / r1) / (2 * Math.PI * k) : (1 / r1 - 1 / r2) / (4 * Math.PI * k)

/** Convection resistance of the outer surface at radius r. */
export const convectionResistance = (shape: Shape, r: number, h: number): number =>
  1 / (h * (shape === 'cylinder' ? 2 * Math.PI * r : 4 * Math.PI * r * r))

/** Outer radius at which the total resistance is smallest, so the heat loss largest. */
export const criticalRadius = (shape: Shape, k: number, h: number): number =>
  (shape === 'cylinder' ? 1 : 2) * (k / h)

export interface Layer {
  shape: Shape
  /** Radius of the bare body */
  r1: number
  /** Outer radius of the insulation; a value below r1 means no insulation */
  r2: number
  k: number
  h: number
  /** Temperature of the bare surface minus that of the surroundings, K */
  dT: number
}

/** Heat flow outwards: W per metre for a cylinder, W for a sphere. */
export function heatLoss({ shape, r1, r2, k, h, dT }: Layer): number {
  const outer = Math.max(r1, r2)
  return dT / (conductionResistance(shape, r1, outer, k) + convectionResistance(shape, outer, h))
}

/**
 * Temperature above the surroundings at radius r, from the bare surface to the outside of the insulation of a
 * cylinder: the same heat flow crosses every radius, so the drop grows with the resistance passed.
 */
export function temperatureAt(layer: Omit<Layer, 'shape'>, r: number): number {
  const { r1, r2, k, dT } = layer
  const radius = Math.min(Math.max(r, r1), Math.max(r1, r2))
  return dT - heatLoss({ ...layer, shape: 'cylinder' }) * conductionResistance('cylinder', r1, radius, k)
}
