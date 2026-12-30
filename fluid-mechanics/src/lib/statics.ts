// Fluids at rest (and the two simplest flows of lesson 01). SI units throughout.
export const G = 9.81
export const WATER = 1000

const rad = (deg: number) => (deg * Math.PI) / 180

/** Plane Couette flow: the upper plate at y = h moves at U, the lower one is at rest. */
export const couette = (mu: number, U: number, h: number) => ({
  tau: (mu * U) / h,
  u: (y: number) => (U * y) / h,
})

/** Height a liquid climbs in a tube of diameter d; negative when the liquid is pushed down. */
export const capillaryRise = (sigma: number, thetaDeg: number, rho: number, d: number) =>
  (4 * sigma * Math.cos(rad(thetaDeg))) / (rho * G * d)

/** Young–Laplace: pressure jump across one surface with the two principal radii R1 and R2. */
export const laplace = (sigma: number, R1: number, R2: number) => sigma * (1 / R1 + 1 / R2)

/** Meniscus of a narrow tube: a spherical cap. Height above its lowest point at radius r. */
export function meniscus(r: number, a: number, thetaDeg: number): number {
  const c = Math.cos(rad(thetaDeg))
  if (Math.abs(c) < 1e-9) return 0
  const R = a / Math.abs(c)
  return Math.sign(c) * (R - Math.sqrt(Math.max(0, R * R - r * r)))
}

/**
 * Force on a plane rectangular gate, one side wetted. d is the depth of its top edge, L its length along the
 * slope, th its angle from the horizontal and b its width. ybar and ycp are measured along the slope from the
 * free surface.
 */
export function gate(d: number, L: number, thDeg: number, b: number, rho = WATER) {
  const s = Math.sin(rad(thDeg))
  const hc = d + (L / 2) * s,
    A = b * L,
    F = rho * G * hc * A
  const ybar = hc / s,
    ycp = ybar + (b * L ** 3) / 12 / (A * ybar)
  return { hc, A, F, ybar, ycp, hcp: ycp * s }
}

/**
 * Quarter-circle gate of radius R and width w with the liquid on its concave side; the free surface is H above
 * the centre O. The vertical part pushes down and the horizontal part outwards.
 */
export function quarterGate(R: number, H: number, w: number, rho = WATER) {
  const Fh = rho * G * w * (H * R + (R * R) / 2),
    Fv = rho * G * w * (R * H + (Math.PI * R * R) / 4)
  return { Fh, Fv, F: Math.hypot(Fh, Fv), below: (Math.atan2(Fv, Fh) * 180) / Math.PI }
}

export type P2 = [number, number]

/** The part of a polygon at or below the level y = wl. */
export function clipBelow(poly: P2[], wl: number): P2[] {
  const out: P2[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      inA = a[1] <= wl,
      inB = b[1] <= wl
    if (inA) out.push(a)
    if (inA !== inB) {
      const t = (wl - a[1]) / (b[1] - a[1])
      out.push([a[0] + t * (b[0] - a[0]), wl])
    }
  }
  return out
}

/** Area and centroid of a polygon whose corners go anticlockwise. */
export function areaCentroid(p: P2[]): { A: number; c: P2 } {
  let A = 0,
    cx = 0,
    cy = 0
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i],
      [x1, y1] = p[(i + 1) % p.length],
      k = x0 * y1 - x1 * y0
    A += k
    cx += (x0 + x1) * k
    cy += (y0 + y1) * k
  }
  A /= 2
  return A === 0 ? { A: 0, c: [0, 0] } : { A, c: [cx / (6 * A), cy / (6 * A)] }
}

/**
 * A floating box of width b and height h with density ratio s, heeled by phi degrees, G at the origin. wl is
 * the water level that keeps the displaced area equal to s·b·h; GZ > 0 is a restoring arm.
 */
export function heeled(b: number, h: number, s: number, phi: number) {
  const cs = Math.cos(rad(phi)),
    sn = Math.sin(rad(phi))
  const corners: P2[] = [
    [-b / 2, -h / 2],
    [b / 2, -h / 2],
    [b / 2, h / 2],
    [-b / 2, h / 2],
  ]
  const hull = corners.map(([x, y]) => [x * cs - y * sn, x * sn + y * cs] as P2)
  const target = s * b * h
  let lo = -(b + h),
    hi = b + h
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (areaCentroid(clipBelow(hull, mid)).A < target) lo = mid
    else hi = mid
  }
  const wl = (lo + hi) / 2,
    B = areaCentroid(clipBelow(hull, wl)).c
  return { hull, wl, B, GZ: -B[0] }
}

/** Upright stability of the floating box: draft, BM = I/V, BG and GM. */
export function boxStability(b: number, h: number, s: number) {
  const draft = s * h,
    BM = (b * b) / (12 * draft),
    BG = (h - draft) / 2
  return { draft, BM, BG, GM: BM - BG }
}

/** Slope (tan) of the free surface in a tank with horizontal acceleration ax and upward acceleration az. */
export const surfaceSlope = (ax: number, az: number) => ax / (G + az)

/**
 * A cylinder of radius R filled to depth h0, spun at omega. The surface is a paraboloid with the same volume
 * under it as before. `dry` says that the middle of the floor is uncovered, where this formula no longer holds.
 */
export function spinning(omega: number, R: number, h0: number) {
  const rise = (omega * omega * R * R) / (2 * G)
  return {
    rise,
    centre: h0 - rise / 2,
    rim: h0 + rise / 2,
    height: (r: number) => h0 - rise / 2 + (omega * omega * r * r) / (2 * G),
    dry: h0 - rise / 2 < 0,
  }
}
