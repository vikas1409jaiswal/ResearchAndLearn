// Failure and energy (spec 14, group C).

// ---- Combined loading of a round bar (N, mm, MPa) ----

/** Axial force N, bending moment M and torque T at a section of a solid round bar: the most stressed surface point */
export function roundBar(N: number, M: number, T: number, D: number) {
  const sx = (4 * N) / (Math.PI * D * D) + (32 * M) / (Math.PI * D ** 3)
  const txy = (16 * T) / (Math.PI * D ** 3)
  const R = Math.hypot(sx / 2, txy)
  const s1 = sx / 2 + R,
    s2 = sx / 2 - R
  return { sx, txy, s1, s2, tresca: 2 * R, mises: Math.hypot(sx, Math.sqrt(3) * txy) }
}

/** Whether a compressive load at (ey, ez) on a b × h rectangle (b along z) leaves no part in tension */
export const inKern = (ey: number, ez: number, b: number, h: number) =>
  (6 * Math.abs(ey)) / h + (6 * Math.abs(ez)) / b <= 1 + 1e-12

// ---- Thick cylinder (Lamé) ----

export function lame(pi: number, po: number, ri: number, ro: number) {
  const A = (pi * ri * ri - po * ro * ro) / (ro * ro - ri * ri),
    B = ((pi - po) * ri * ri * ro * ro) / (ro * ro - ri * ri)
  return { A, B, radial: (r: number) => A - B / (r * r), hoop: (r: number) => A + B / (r * r) }
}

// ---- Circular hole in a plate (Kirsch), remote tension s along x, theta from x ----

export function kirsch(s: number, a: number, r: number, theta: number) {
  const q = (a / r) ** 2,
    c = Math.cos(2 * theta),
    n = Math.sin(2 * theta)
  const sr = (s / 2) * (1 - q) + (s / 2) * (1 - 4 * q + 3 * q * q) * c
  const st = (s / 2) * (1 + q) - (s / 2) * (1 + 3 * q * q) * c
  const srt = -(s / 2) * (1 + 2 * q - 3 * q * q) * n
  const cos = Math.cos(theta),
    sin = Math.sin(theta)
  return {
    sr,
    st,
    srt,
    sx: sr * cos * cos + st * sin * sin - 2 * srt * sin * cos,
    sy: sr * sin * sin + st * cos * cos + 2 * srt * sin * cos,
  }
}

/** Factor on the net-section stress for a central hole, d/w = ratio (a fitted curve, up to about 0.6) */
export const holeKt = (ratio: number) => 3 - 3.14 * ratio + 3.667 * ratio ** 2 - 1.527 * ratio ** 3

// ---- Energy ----

/** Greatest deflection over static deflection for a weight falling from height h */
export const impactFactor = (h: number, staticDeflection: number) =>
  1 + Math.sqrt(1 + (2 * h) / staticDeflection)

/**
 * An L-shaped frame: column of height H fixed at the base, arm of length a at its top. At the arm's end a load P
 * downwards and a force F sideways, away from the column. Bending only. Any consistent units.
 */
export function bracketFrame(P: number, F: number, H: number, a: number, EI: number) {
  const flex = {
    vv: (a ** 3 / 3 + a * a * H) / EI,
    vh: (a * H * H) / (2 * EI),
    hh: H ** 3 / (3 * EI),
  }
  /** Sideways movement of the column at height s */
  const column = (s: number) => (P * a * s * s * 0.5 + F * ((H * s * s) / 2 - s ** 3 / 6)) / EI
  const slopeTop = (P * a * H + (F * H * H) / 2) / EI
  /** Downward movement of the arm at distance x from the column */
  const arm = (x: number) => slopeTop * x + (P * x * x * (3 * a - x)) / (6 * EI)
  return { flex, down: flex.vv * P + flex.vh * F, across: flex.vh * P + flex.hh * F, column, arm }
}

// ---- Columns ----

/** Root of tan(x) = x for the fixed–pinned column */
const FIXED_PINNED = 4.493409457909064

export type Ends = 'pp' | 'fp' | 'ff' | 'fc'
/** Effective length factor */
export const K: Record<Ends, number> = { pp: 1, fp: Math.PI / FIXED_PINNED, ff: 0.5, fc: 2 }

export const eulerLoad = (E: number, I: number, L: number, ends: Ends) =>
  (Math.PI ** 2 * E * I) / (K[ends] * L) ** 2

const fixedPinned = (s: number) => {
  const k = FIXED_PINNED
  return Math.sin(k * s) - k * s + k * (1 - Math.cos(k * s))
}
const FP_MAX = Math.max(...Array.from({ length: 1001 }, (_, i) => fixedPinned(i / 1000)))

/** Buckled shape at the fraction s of the height (0 is the lower, fixed or pinned end), greatest value 1 */
export function modeShape(ends: Ends, s: number) {
  if (ends === 'pp') return Math.sin(Math.PI * s)
  if (ends === 'ff') return (1 - Math.cos(2 * Math.PI * s)) / 2
  if (ends === 'fc') return 1 - Math.cos((Math.PI * s) / 2)
  return fixedPinned(s) / FP_MAX
}

/** Secant formula: greatest compressive stress under load P with eccentricity e, c to the extreme fibre */
export function secantStress(
  P: number,
  { A, r, c, e, Le, E }: { A: number; r: number; c: number; e: number; Le: number; E: number },
) {
  const angle = (Le / (2 * r)) * Math.sqrt(P / (E * A))
  if (angle >= Math.PI / 2) return Infinity
  return (P / A) * (1 + (e * c) / (r * r) / Math.cos(angle))
}

// ---- Plastic bending of a rectangle b × h ----

export function plasticRect(b: number, h: number, sy: number) {
  const My = (sy * b * h * h) / 6,
    Mp = (sy * b * h * h) / 4
  /** Half-depth of the elastic core under moment M (h/2 up to My, 0 at Mp) */
  const core = (M: number) =>
    Math.abs(M) <= My ? h / 2 : Math.sqrt(Math.max(0, 3 * ((h * h) / 4 - Math.abs(M) / (sy * b))))
  /** Bending stress at height y under a sagging moment M ≤ Mp (tension positive below) */
  const stress = (M: number, y: number) => {
    if (Math.abs(M) <= My) return (-12 * M * y) / (b * h ** 3)
    const c = core(M)
    return -Math.sign(M) * sy * (Math.abs(y) >= c ? Math.sign(y) : y / c)
  }
  return { My, Mp, core, stress }
}
