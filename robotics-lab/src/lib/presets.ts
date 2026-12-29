import { D2R, type JointRow } from './math'

const R = (d: number, a: number, al: number, lo = -180, hi = 180): JointRow => ({
  t: 'R',
  th: 0,
  d,
  a,
  al: al * D2R,
  lo,
  hi,
})
const P = (th: number, a: number, al: number, lo: number, hi: number): JointRow => ({
  t: 'P',
  th: th * D2R,
  d: 0,
  a,
  al: al * D2R,
  lo,
  hi,
})

export interface Preset {
  title: string
  cfg: string
  rows: JointRow[]
  q0: number[] // slider units
  desc: string
  /** Id of the page that treats this arm */
  lesson?: string
}
export type PresetKey =
  'planar2R' | 'cartesian' | 'cylindrical' | 'spherical' | 'scara' | 'articulated' | 'arm6'

/** Standard (classical) DH tables. Lengths in metres, joint ranges in degrees (R) or metres (P). */
export const PRESETS: Record<PresetKey, Preset> = {
  planar2R: {
    title: 'Planar 2R',
    cfg: 'RR',
    rows: [R(0, 1.6, 0), R(0, 1.2, 0)],
    q0: [40, 60],
    desc: 'Two parallel revolute joints — the textbook example.',
    lesson: '10',
  },
  cartesian: {
    title: 'Cartesian (PPP / gantry)',
    cfg: 'PPP',
    rows: [P(0, 0, -90, 0, 2), P(-90, 0, -90, 0, 2), P(0, 0, 0, 0, 2)],
    q0: [1, 1, 1],
    desc: 'Three orthogonal prismatic joints. Workspace is a rectangular box.',
  },
  cylindrical: {
    title: 'Cylindrical (RPP)',
    cfg: 'RPP',
    rows: [R(0.3, 0, 0), P(0, 0, -90, 0, 1.5), P(0, 0, 0, 0.3, 1.5)],
    q0: [40, 0.8, 1],
    desc: 'Rotate, lift, extend. Workspace is a hollow cylinder.',
  },
  spherical: {
    title: 'Spherical (RRP / Stanford type)',
    cfg: 'RRP',
    rows: [R(0.7, 0, -90), R(0, 0, 90, -80, 80), P(0, 0, 0, 0.4, 1.6)],
    q0: [40, 20, 1],
    desc: 'Two rotations then a telescoping arm. Workspace is part of a spherical shell.',
  },
  scara: {
    title: 'SCARA (RRP)',
    cfg: 'RRP',
    rows: [R(0.9, 1.0, 0, -130, 130), R(0, 0.8, 180, -145, 145), P(0, 0, 0, 0, 0.6)],
    q0: [30, 40, 0.2],
    desc: 'Two vertical revolute joints + a vertical slide. Compliant in the plane, rigid in z.',
  },
  articulated: {
    title: 'Articulated (RRR, anthropomorphic)',
    cfg: 'RRR',
    rows: [R(0.7, 0, 90), R(0, 1.3, 0, -20, 160), R(0, 1.1, 0, -150, 0)],
    q0: [30, 60, -70],
    desc: 'Waist, shoulder, elbow. The classic human-arm style.',
  },
  arm6: {
    title: '6R arm with offset (PUMA-like)',
    cfg: 'RRRRRR',
    rows: [
      R(0.5, 0, 90),
      R(0, 0.86, 0, -160, 160),
      R(0.3, 0, -90, -150, 150),
      R(0.86, 0, 90),
      R(0, 0, -90, -100, 100),
      R(0.25, 0, 0),
    ],
    q0: [20, -50, 60, 30, 40, 0],
    desc: 'Six revolute joints; the last three axes meet (spherical wrist), so orientation is decoupled from position.',
  },
}
export const NAMED = ['cartesian', 'cylindrical', 'spherical', 'scara', 'articulated'] as PresetKey[]

/** DH table as TeX with variable entries highlighted. */
export function dhTableTex(rows: JointRow[]): string {
  const V = (s: string) => `\\color{#e08a1e}{${s}}`
  const deg = (x: number) => `${parseFloat((x / D2R).toFixed(1))}^\\circ`
  const body = rows
    .map(
      (r, i) =>
        `${i + 1} & ${r.t === 'R' ? V(`\\theta_{${i + 1}}`) : deg(r.th)} & ${r.t === 'P' ? V(`d_{${i + 1}}`) : parseFloat(r.d.toFixed(2))} & ${parseFloat(r.a.toFixed(2))} & ${deg(r.al)}`,
    )
    .join('\\\\')
  return `\\begin{array}{c|cccc} i & \\theta_i & d_i & a_i & \\alpha_i \\\\ \\hline ${body}\\end{array}`
}
