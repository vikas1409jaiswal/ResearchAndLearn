import type { Vec3 } from './math'
import { PRESETS } from './presets'

const cl = (x: number) => Math.max(-1, Math.min(1, x))
/** Planar 2R IK; sg = ±1 picks the elbow. */
export function solve2(x: number, y: number, l1: number, l2: number, sg: number) {
  const raw = (x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2),
    c2 = cl(raw),
    s2 = sg * Math.sqrt(1 - c2 * c2)
  return {
    ok: Math.abs(raw) <= 1,
    q: [Math.atan2(y, x) - Math.atan2(l2 * s2, l1 + l2 * c2), Math.atan2(s2, c2)],
  }
}
/** Articulated 3R (preset 'articulated') closed-form IK. fr = ±1 front/back, el = ±1 elbow. Returns radians. */
export function ik3R(t: Vec3, el = 1, fr = 1) {
  const [d1, a2, a3] = [
    PRESETS.articulated.rows[0].d,
    PRESETS.articulated.rows[1].a,
    PRESETS.articulated.rows[2].a,
  ]
  const o = solve2(fr * Math.hypot(t[0], t[1]), t[2] - d1, a2, a3, el)
  return { ok: o.ok, q: [Math.atan2(t[1], t[0]) + (fr === 1 ? 0 : Math.PI), ...o.q] }
}
