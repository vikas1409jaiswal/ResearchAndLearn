/** Cells of cylindrical and spherical coordinates: exact volume against the Jacobian estimate. */
export type Vec = [number, number, number]

export const cylindrical = (r: number, theta: number, z: number): Vec => [
  r * Math.cos(theta),
  r * Math.sin(theta),
  z,
]

/** `phi` is measured from the +z axis. */
export const spherical = (rho: number, phi: number, theta: number): Vec => [
  rho * Math.sin(phi) * Math.cos(theta),
  rho * Math.sin(phi) * Math.sin(theta),
  rho * Math.cos(phi),
]

export type Range = [number, number]

export const cylindricalCell = (r: Range, theta: Range, z: Range) => ({
  exact: ((r[1] ** 2 - r[0] ** 2) / 2) * (theta[1] - theta[0]) * (z[1] - z[0]),
  estimate: ((r[0] + r[1]) / 2) * (r[1] - r[0]) * (theta[1] - theta[0]) * (z[1] - z[0]),
})

export const sphericalCell = (rho: Range, phi: Range, theta: Range) => ({
  exact: ((rho[1] ** 3 - rho[0] ** 3) / 3) * (Math.cos(phi[0]) - Math.cos(phi[1])) * (theta[1] - theta[0]),
  estimate:
    ((rho[0] + rho[1]) / 2) ** 2 *
    Math.sin((phi[0] + phi[1]) / 2) *
    (rho[1] - rho[0]) *
    (phi[1] - phi[0]) *
    (theta[1] - theta[0]),
})

/** Part i of n equal parts of a range. */
export const part = ([from, to]: Range, i: number, n: number): Range => [
  from + ((to - from) * i) / n,
  from + ((to - from) * (i + 1)) / n,
]
