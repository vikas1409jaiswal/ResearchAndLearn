// Compressible flow, open channels and machines (group D). SI units; gamma is the specific-heat ratio.
import { G } from './statics.ts'

function bisect(rises: (x: number) => boolean, lo: number, hi: number) {
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    if (rises(m)) hi = m
    else lo = m
  }
  return (lo + hi) / 2
}

/** A/A* at Mach M. */
export const areaRatio = (M: number, k = 1.4) =>
  (1 / M) * ((2 / (k + 1)) * (1 + ((k - 1) / 2) * M * M)) ** ((k + 1) / (2 * (k - 1)))
/** p/p0 of isentropic flow. */
export const pressureRatio = (M: number, k = 1.4) => (1 + ((k - 1) / 2) * M * M) ** (-k / (k - 1))
/** The Mach number for an area ratio, on the subsonic or the supersonic branch. */
export function machFor(ar: number, supersonic: boolean, k = 1.4) {
  if (ar <= 1) return 1
  return supersonic
    ? bisect((m) => areaRatio(m, k) >= ar, 1, 40)
    : bisect((m) => areaRatio(m, k) <= ar, 1e-5, 1)
}

/** Ratios across a normal shock with upstream Mach number M ≥ 1. */
export function normalShock(M: number, k = 1.4) {
  const p = 1 + ((2 * k) / (k + 1)) * (M * M - 1),
    rho = ((k + 1) * M * M) / ((k - 1) * M * M + 2)
  return {
    M2: Math.sqrt(((k - 1) * M * M + 2) / (2 * k * M * M - (k - 1))),
    p,
    rho,
    T: p / rho,
    p0: rho ** (k / (k - 1)) * ((k + 1) / (2 * k * M * M - (k - 1))) ** (1 / (k - 1)),
  }
}

/**
 * A converging–diverging nozzle with the throat at x = 0.5 of its length and exit area ratio Ae, between a
 * reservoir at p0 and the back pressure pb (as a share of p0).
 */
export function nozzle(Ae: number, pb: number, k = 1.4) {
  const area = (x: number) =>
    x <= 0.5 ? 1 + 2 * ((0.5 - x) / 0.5) ** 2 : 1 + (Ae - 1) * ((x - 0.5) / 0.5) ** 2
  const exitSup = machFor(Ae, true, k)
  // exit pressures: choked with subsonic exit, shock at the exit, and the design value
  const P1 = pressureRatio(machFor(Ae, false, k), k),
    P3 = pressureRatio(exitSup, k),
    P2 = P3 * normalShock(exitSup, k).p
  const xs = Array.from({ length: 201 }, (_, i) => i / 200)
  let M: number[],
    p: number[],
    regime: string,
    shock: number | null = null
  if (pb >= P1) {
    const exit = Math.sqrt(Math.max(0, (2 / (k - 1)) * (pb ** (-(k - 1) / k) - 1)))
    const As = exit > 0 ? Ae / areaRatio(exit, k) : 0
    M = xs.map((x) => (As > 0 ? machFor(area(x) / As, false, k) : 0))
    p = M.map((m) => pressureRatio(m, k))
    regime = 'subsonic throughout'
  } else if (pb > P2) {
    const exitPressure = (x: number) => {
      const loss = normalShock(machFor(area(x), true, k), k).p0
      return loss * pressureRatio(machFor(Ae * loss, false, k), k)
    }
    shock = bisect((x) => exitPressure(x) <= pb, 0.5, 1)
    const loss = normalShock(machFor(area(shock), true, k), k).p0
    M = xs.map((x) => (x < shock! ? machFor(area(x), x > 0.5, k) : machFor(area(x) * loss, false, k)))
    p = M.map((m, i) => (xs[i] < shock! ? 1 : loss) * pressureRatio(m, k))
    regime = 'normal shock inside the nozzle'
  } else {
    M = xs.map((x) => machFor(area(x), x > 0.5, k))
    p = M.map((m) => pressureRatio(m, k))
    regime =
      pb > P3 * 1.001
        ? 'over-expanded: oblique shocks outside'
        : pb < P3 * 0.999
          ? 'under-expanded: expansion fans outside'
          : 'design condition: no shock'
  }
  return { area, xs, M, p, P1, P2, P3, shock, regime, exit: exitSup }
}

/** Deflection (radians) of an oblique shock at angle beta (radians). */
export const deflection = (M: number, beta: number, k = 1.4) =>
  Math.atan(
    ((2 / Math.tan(beta)) * (M * M * Math.sin(beta) ** 2 - 1)) / (M * M * (k + Math.cos(2 * beta)) + 2),
  )

/** The largest deflection, and the weak and strong shock angles (degrees) for a deflection in degrees. */
export function obliqueShock(M: number, thetaDeg: number, k = 1.4) {
  const deg = 180 / Math.PI,
    mu = Math.asin(1 / M)
  // golden-section search for the maximum of the θ–β curve
  let a = mu,
    b = Math.PI / 2
  for (let i = 0; i < 70; i++) {
    const c = b - (b - a) * 0.618,
      d = a + (b - a) * 0.618
    if (deflection(M, c, k) > deflection(M, d, k)) b = d
    else a = c
  }
  const at = (a + b) / 2,
    max = deflection(M, at, k)
  const th = thetaDeg / deg
  const attached = th <= max && th > 0
  const weak = attached ? bisect((x) => deflection(M, x, k) >= th, mu, at) : NaN
  const strong = attached ? bisect((x) => deflection(M, x, k) <= th, at, Math.PI / 2) : NaN
  const state = (beta: number) => {
    const n = normalShock(M * Math.sin(beta), k)
    return { ...n, M2: n.M2 / Math.sin(beta - th) }
  }
  return {
    mu: mu * deg,
    thetaMax: max * deg,
    weak: weak * deg,
    strong: strong * deg,
    after: attached ? state(weak) : null,
    state,
  }
}

/** Prandtl–Meyer function in degrees. */
export function prandtlMeyer(M: number, k = 1.4) {
  const r = Math.sqrt((k + 1) / (k - 1)),
    s = Math.sqrt(M * M - 1)
  return ((r * Math.atan(s / r) - Math.atan(s)) * 180) / Math.PI
}

/** A trapezoidal channel: bed width b, side slope m (horizontal per vertical). */
export function channel(b: number, m: number) {
  const A = (y: number) => (b + m * y) * y,
    P = (y: number) => b + 2 * y * Math.sqrt(1 + m * m),
    T = (y: number) => b + 2 * m * y
  const flow = (y: number, S: number, n: number) => (1 / n) * A(y) * (A(y) / P(y)) ** (2 / 3) * Math.sqrt(S)
  return {
    A,
    P,
    T,
    flow,
    normalDepth: (Q: number, S: number, n: number) => bisect((y) => flow(y, S, n) >= Q, 1e-6, 100),
    criticalDepth: (Q: number) => bisect((y) => (Q * Q * T(y)) / (G * A(y) ** 3) <= 1, 1e-6, 100),
    froude: (y: number, Q: number) => Q / A(y) / Math.sqrt((G * A(y)) / T(y)),
  }
}

/** A rectangular channel with flow q per unit width coming in at depth y1. */
export function jump(q: number, y1: number) {
  const froude = q / (y1 * Math.sqrt(G * y1))
  const supercritical = froude > 1
  const y2 = supercritical ? (y1 / 2) * (Math.sqrt(1 + 8 * froude * froude) - 1) : y1
  return {
    froude,
    supercritical,
    y2,
    yc: ((q * q) / G) ** (1 / 3),
    loss: (y2 - y1) ** 3 / (4 * y1 * y2),
    energy: (y: number) => y + (q * q) / (2 * G * y * y),
  }
}

/** Euler head at the outlet of a radial impeller with no swirl at inlet. beta is from the tangent. */
export function impeller(rpm: number, r2: number, b2: number, betaDeg: number, Q: number) {
  const u2 = ((rpm * 2 * Math.PI) / 60) * r2,
    beta = (betaDeg * Math.PI) / 180
  const Vr = Q / (2 * Math.PI * r2 * b2),
    Vt = u2 - Vr / Math.tan(beta),
    H = (u2 * Vt) / G
  return { u2, Vr, Vt, V: Math.hypot(Vr, Vt), H, power: 1000 * G * Q * H }
}

export interface Pumping {
  /** Shut-off head and free-delivery flow of one pump at its design speed */
  H0: number
  Qmax: number
  /** Static head and friction coefficient of the system, h = Hst + K Q² */
  Hst: number
  K: number
  /** Speed over design speed */
  speed: number
  layout: 'one' | 'par' | 'ser'
}

export function operatingPoint({ H0, Qmax, Hst, K, speed, layout }: Pumping) {
  const np = layout === 'par' ? 2 : 1,
    ns = layout === 'ser' ? 2 : 1
  const pump = (Q: number) => ns * speed * speed * H0 * (1 - (Q / (np * speed * Qmax)) ** 2)
  const system = (Q: number) => Hst + K * Q * Q
  const delivers = pump(0) > Hst
  const Q = delivers ? bisect((q) => pump(q) <= system(q), 0, np * speed * Qmax) : 0
  // efficiency: a parabola with its best point at 60 % of free delivery
  const x = Q / (0.6 * Qmax * speed * np)
  const eta = Math.max(0, 0.8 * (2 * x - x * x))
  return {
    pump,
    system,
    delivers,
    Q,
    H: system(Q),
    eta,
    power: eta > 0.02 ? (1000 * G * Q * system(Q)) / eta : NaN,
  }
}

/** Available net positive suction head: pressures in Pa, lift positive when the pump is above the water. */
export const npsh = (pAtm: number, pVap: number, lift: number, loss: number, rho = 1000) =>
  (pAtm - pVap) / (rho * G) - lift - loss
