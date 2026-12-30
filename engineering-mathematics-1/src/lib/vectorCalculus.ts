/** The field F = (x³/3 - w y, y³/3 + w x, k z), its integrals, and what Gauss and Stokes give for them. */
export type Vec = [number, number, number]

export const field =
  (w: number, k: number) =>
  ([x, y, z]: Vec): Vec => [x ** 3 / 3 - w * y, y ** 3 / 3 + w * x, k * z]

export const divergence = (k: number, [x, y]: Vec): number => x * x + y * y + k

/** Outward flux through the sphere of radius R with centre (cx, 0, 0), summed over patches of the surface. */
export function flux(w: number, k: number, R: number, cx: number, n = 48): number {
  const F = field(w, k)
  const dPhi = Math.PI / n,
    dTheta = (2 * Math.PI) / n
  let sum = 0
  for (let i = 0; i < n; i++) {
    const phi = (i + 0.5) * dPhi
    for (let j = 0; j < n; j++) {
      const theta = (j + 0.5) * dTheta
      const normal: Vec = [Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi)]
      const value = F([cx + R * normal[0], R * normal[1], R * normal[2]])
      sum += (value[0] * normal[0] + value[1] * normal[1] + value[2] * normal[2]) * R * R * Math.sin(phi)
    }
  }
  return sum * dPhi * dTheta
}

/** The volume integral of the divergence over the same ball, done by hand. */
export const gaussFlux = (k: number, R: number, cx: number): number =>
  (4 / 3) * Math.PI * R ** 3 * (cx * cx + (2 * R * R) / 5 + k)

/** A point of the circle of radius R round (cx, 0, 0), tilted by `tilt` radians about the x direction. */
export const rim = (R: number, cx: number, tilt: number, t: number): Vec => [
  cx + R * Math.cos(t),
  R * Math.sin(t) * Math.cos(tilt),
  R * Math.sin(t) * Math.sin(tilt),
]

export const normalOf = (tilt: number): Vec => [0, -Math.sin(tilt), Math.cos(tilt)]

/** The line integral of F round that circle. */
export function circulation(w: number, k: number, R: number, cx: number, tilt: number, n = 360): number {
  const F = field(w, k)
  let sum = 0
  for (let i = 0; i < n; i++) {
    const a = rim(R, cx, tilt, (2 * Math.PI * i) / n),
      b = rim(R, cx, tilt, (2 * Math.PI * (i + 1)) / n)
    const middle = F(rim(R, cx, tilt, (2 * Math.PI * (i + 0.5)) / n))
    sum += middle[0] * (b[0] - a[0]) + middle[1] * (b[1] - a[1]) + middle[2] * (b[2] - a[2])
  }
  return sum
}

/** The flux of curl F = (0, 0, 2w) through the flat disc. */
export const stokesCirculation = (w: number, R: number, tilt: number): number =>
  2 * w * Math.PI * R * R * Math.cos(tilt)
