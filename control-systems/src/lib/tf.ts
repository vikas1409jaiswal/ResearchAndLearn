import { cabs, carg, peval, pmul, type Cx } from '@shared/numeric'

/** Simulate num(s)/den(s) (proper, any order) driven by u(t). Phase-variable form + RK4. Returns sampled output. */
export function tfSim(
  num: number[],
  den: number[],
  u: (t: number) => number,
  T: number,
  dt = 0.002,
  every = 5,
) {
  const lead = den[0],
    d = den.map((x) => x / lead),
    nn = d.length - 1
  const nm = num.map((x) => x / lead)
  while (nm.length < d.length) nm.unshift(0)
  // coefficient of s^k (k = 0..nn) is c[nn-k]
  const dk = (k: number) => d[nn - k],
    nk = (k: number) => nm[nn - k],
    nTop = nm[0]
  const Cc = Array.from({ length: nn }, (_, k) => nk(k) - nTop * dk(k))
  const f = (x: number[], uu: number) => {
    const dx = new Array<number>(nn)
    for (let i = 0; i < nn - 1; i++) dx[i] = x[i + 1]
    let s = uu
    for (let k = 0; k < nn; k++) s -= dk(k) * x[k]
    dx[nn - 1] = s
    return dx
  }
  const out = (x: number[], uu: number) => Cc.reduce((a, c, k) => a + c * x[k], 0) + nTop * uu
  let x = new Array<number>(nn).fill(0)
  const t: number[] = [],
    y: number[] = []
  const steps = Math.round(T / dt)
  for (let i = 0; i <= steps; i++) {
    const tt = i * dt,
      uu = u(tt)
    if (i % every === 0) {
      t.push(tt)
      y.push(out(x, uu))
    }
    const k1 = f(x, uu),
      k2 = f(
        x.map((v, j) => v + (dt / 2) * k1[j]),
        u(tt + dt / 2),
      ),
      k3 = f(
        x.map((v, j) => v + (dt / 2) * k2[j]),
        u(tt + dt / 2),
      ),
      k4 = f(
        x.map((v, j) => v + dt * k3[j]),
        u(tt + dt),
      )
    x = x.map((v, j) => v + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
    if (x.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e9)) {
      for (let j = i + 1; j <= steps; j += every) {
        t.push(j * dt)
        y.push(NaN)
      }
      break
    }
  }
  return { t, y }
}
/** Step response metrics (final value assumed = fv). */
export function stepInfo(t: number[], y: number[], fv = 1) {
  const ok = y.every(Number.isFinite)
  if (!ok) return { os: NaN, tr: NaN, ts: NaN, peak: NaN }
  const peak = Math.max(...y),
    os = Math.max(0, ((peak - fv) / Math.abs(fv)) * 100)
  const i10 = y.findIndex((v) => v >= 0.1 * fv),
    i90 = y.findIndex((v) => v >= 0.9 * fv)
  let ts = NaN
  for (let i = y.length - 1; i >= 0; i--)
    if (Math.abs(y[i] - fv) > 0.02 * Math.abs(fv)) {
      ts = i < y.length - 1 ? t[i + 1] : NaN
      break
    }
  if (Number.isNaN(ts) && y.every((v) => Math.abs(v - fv) <= 0.02 * Math.abs(fv))) ts = 0
  return { os, tr: i10 >= 0 && i90 >= 0 ? t[i90] - t[i10] : NaN, ts, peak }
}
export const logspace = (a: number, b: number, n: number) =>
  Array.from({ length: n }, (_, i) => 10 ** (a + ((b - a) * i) / (n - 1)))
/** Frequency response of num/den at jω → [magnitude, phase(rad, unwrapped later)]. */
export function fresp(num: number[], den: number[], w: number): { mag: number; ph: number } {
  const s: Cx = [0, w],
    a = peval(num, s),
    b = peval(den, s),
    q: Cx = [
      (a[0] * b[0] + a[1] * b[1]) / (b[0] ** 2 + b[1] ** 2),
      (a[1] * b[0] - a[0] * b[1]) / (b[0] ** 2 + b[1] ** 2),
    ]
  return { mag: cabs(q), ph: carg(q) }
}
export const unwrap = (ph: number[]) => {
  const o = [ph[0]]
  for (let i = 1; i < ph.length; i++) {
    let d = ph[i] - ph[i - 1]
    while (d > Math.PI) d -= 2 * Math.PI
    while (d < -Math.PI) d += 2 * Math.PI
    o.push(o[i - 1] + d)
  }
  return o
}
export { pmul }
