// Stress and strain (spec 14, group A). Stresses in MPa, strains as plain numbers, tension positive.
import type { Vec3 } from '@shared/three/math/vec'

// ---- Tensile test: elastic, then the power law σ = K εⁿ in true stress and true strain ----

export interface Material {
  /** Young's modulus, MPa */
  E: number
  /** Strength coefficient, MPa */
  K: number
  /** Strain-hardening exponent */
  n: number
}

/** True strain at which the elastic line meets the power law */
export const yieldStrain = ({ E, K, n }: Material) => (K / E) ** (1 / (1 - n))

/** True stress at true strain eps, while the strain is still uniform along the gauge length */
export function trueStress(m: Material, eps: number) {
  return eps <= yieldStrain(m) ? m.E * eps : m.K * eps ** m.n
}

/**
 * The point of the test at true strain eps: true and engineering values. Volume is taken as constant (true of the
 * plastic part), so the area is A0·e^(−ε).
 */
export function tensilePoint(m: Material, eps: number) {
  const s = trueStress(m, eps)
  return { eps, strain: Math.expm1(eps), trueStress: s, engStress: s * Math.exp(-eps) }
}

/** Considère: necking starts where dσ/dε = σ, at ε = n for the power law. Returns the ultimate strength too. */
export function necking(m: Material) {
  return { ...tensilePoint(m, m.n), engUltimate: tensilePoint(m, m.n).engStress }
}

/** True strain left after unloading along a line of slope E */
export const permanentStrain = (m: Material, eps: number) => Math.max(0, eps - trueStress(m, eps) / m.E)

// ---- Stress at a point ----

export interface Stress {
  sx: number
  sy: number
  sz: number
  txy: number
  tyz: number
  tzx: number
}

/** Unit normal from its angle phi about z (from x) and its angle theta down from z, both in radians */
export const normalFrom = (phi: number, theta: number): Vec3 => [
  Math.sin(theta) * Math.cos(phi),
  Math.sin(theta) * Math.sin(phi),
  Math.cos(theta),
]

/** Cauchy's relation t = σ·n, split into the part along n and the part in the plane */
export function traction(s: Stress, n: Vec3) {
  const t: Vec3 = [
    s.sx * n[0] + s.txy * n[1] + s.tzx * n[2],
    s.txy * n[0] + s.sy * n[1] + s.tyz * n[2],
    s.tzx * n[0] + s.tyz * n[1] + s.sz * n[2],
  ]
  const normal = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]
  const shearVec: Vec3 = [t[0] - normal * n[0], t[1] - normal * n[1], t[2] - normal * n[2]]
  return { t, normal, shearVec, shear: Math.hypot(...shearVec) }
}

/** Principal stresses, largest first: the three roots of det(σ − λI) = 0 (trigonometric solution) */
export function principalStresses({ sx, sy, sz, txy, tyz, tzx }: Stress): [number, number, number] {
  const mean = (sx + sy + sz) / 3
  const a = sx - mean,
    b = sy - mean,
    c = sz - mean
  const J2 = (a * a + b * b + c * c) / 2 + txy * txy + tyz * tyz + tzx * tzx
  if (J2 < 1e-12) return [mean, mean, mean]
  const J3 = a * (b * c - tyz * tyz) - txy * (txy * c - tyz * tzx) + tzx * (txy * tyz - b * tzx)
  const R = Math.sqrt(J2 / 3)
  const angle = Math.acos(Math.max(-1, Math.min(1, J3 / (2 * R ** 3)))) / 3
  const root = (k: number) => mean + 2 * R * Math.cos(angle - (2 * Math.PI * k) / 3)
  return [root(0), root(1), root(2)]
}

/** The corners, in order, of the section of the cube |x|,|y|,|z| ≤ h by the plane through its centre */
export function cubeSection(n: Vec3, h: number): Vec3[] {
  const points: Vec3[] = []
  for (let axis = 0; axis < 3; axis++) {
    const [i, j] = [(axis + 1) % 3, (axis + 2) % 3]
    if (Math.abs(n[axis]) < 1e-9) continue
    for (const u of [-h, h])
      for (const v of [-h, h]) {
        const w = -(n[i] * u + n[j] * v) / n[axis]
        if (Math.abs(w) > h + 1e-9) continue
        const p: Vec3 = [0, 0, 0]
        p[i] = u
        p[j] = v
        p[axis] = w
        if (!points.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 1e-6)) points.push(p)
      }
  }
  if (points.length < 3) return points
  const [a, , c] = points[0]
  const b = points[0][1]
  const len = Math.hypot(a, b, c)
  const u: Vec3 = [a / len, b / len, c / len]
  const v: Vec3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]
  const angle = (p: Vec3) =>
    Math.atan2(p[0] * v[0] + p[1] * v[1] + p[2] * v[2], p[0] * u[0] + p[1] * u[1] + p[2] * u[2])
  return points.sort((p, q) => angle(p) - angle(q))
}

/** Plane stress on the face whose normal is at th radians from x, and the principal values */
export function transformPlane(sx: number, sy: number, txy: number, th: number) {
  const avg = (sx + sy) / 2,
    half = (sx - sy) / 2,
    R = Math.hypot(half, txy)
  return {
    sn: avg + half * Math.cos(2 * th) + txy * Math.sin(2 * th),
    tn: -half * Math.sin(2 * th) + txy * Math.cos(2 * th),
    avg,
    R,
    s1: avg + R,
    s2: avg - R,
    /** Direction of s1, radians */
    thetaP: Math.atan2(txy, half) / 2,
  }
}

/** The three Mohr circles of principal stresses given in any order, largest circle first */
export function mohrCircles(a: number, b: number, c: number) {
  const [s1, s2, s3] = [a, b, c].sort((x, y) => y - x)
  const circle = (hi: number, lo: number) => ({ centre: (hi + lo) / 2, radius: (hi - lo) / 2 })
  return [circle(s1, s3), circle(s1, s2), circle(s2, s3)]
}

// ---- Generalised Hooke's law, isotropic ----

export const shearModulus = (E: number, nu: number) => E / (2 * (1 + nu))
export const bulkModulus = (E: number, nu: number) => E / (3 * (1 - 2 * nu))

/** Normal strains under three normal stresses, the change of volume per unit volume, and the energy per volume */
export function hooke(sx: number, sy: number, sz: number, E: number, nu: number) {
  const ex = (sx - nu * (sy + sz)) / E,
    ey = (sy - nu * (sz + sx)) / E,
    ez = (sz - nu * (sx + sy)) / E
  return { ex, ey, ez, volume: ex + ey + ez, energy: (sx * ex + sy * ey + sz * ez) / 2 }
}

// ---- Indeterminate bars ----

/**
 * Two bars in line, the left one fixed to a wall, a load P (N, towards the right) at the junction, a temperature
 * rise dT and a second wall at the right. gap = 0 means the bar is attached to both walls; gap > 0 means it stops
 * that far short of the right wall and can only push on it. Lengths mm, areas mm², E in MPa. N: tension positive.
 */
export function barsBetweenWalls(bars: [Bar, Bar], { P, dT, gap }: { P: number; dT: number; gap: number }) {
  const [a, b] = bars
  const fa = a.L / (a.A * a.E),
    fb = b.L / (b.A * b.E)
  const thermal = (a.alpha * a.L + b.alpha * b.L) * dT
  /** How far the right end would move with no right wall */
  const free = P * fa + thermal
  const touching = gap === 0 || free >= gap
  const N1 = touching ? (gap - thermal + P * fb) / (fa + fb) : P
  const N2 = touching ? N1 - P : 0
  return {
    touching,
    free,
    N1,
    N2,
    s1: N1 / a.A,
    s2: N2 / b.A,
    /** Movement of the junction towards the right */
    u: N1 * fa + a.alpha * a.L * dT,
  }
}

export interface Bar {
  L: number
  A: number
  E: number
  alpha: number
}

/** Steel core in a copper tube between rigid end plates: the forces that give both the same elongation */
export function sharedLoad(
  { P, dT, L }: { P: number; dT: number; L: number },
  core: Omit<Bar, 'L'>,
  tube: Omit<Bar, 'L'>,
) {
  const kc = 1 / (core.A * core.E),
    kt = 1 / (tube.A * tube.E)
  const Pc = (P * kt + (tube.alpha - core.alpha) * dT) / (kc + kt)
  return { core: Pc, tube: P - Pc, delta: (Pc * kc + core.alpha * dT) * L }
}
