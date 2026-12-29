import { col, pos, type JointRow, type Mat4 } from './math'

/** Geometric Jacobian (6×n): rows 0–2 linear velocity, rows 3–5 angular, from DH frames Ts = fkChain(...). */
export function jac(rows: JointRow[], Ts: Mat4[]): number[][] {
  const n = rows.length,
    p = pos(Ts[n]),
    J: number[][] = Array.from({ length: 6 }, () => [])
  rows.forEach((r, i) => {
    const z = col(Ts[i], 2),
      o = pos(Ts[i]),
      d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]
    const jv =
      r.t === 'R' ? [z[1] * d[2] - z[2] * d[1], z[2] * d[0] - z[0] * d[2], z[0] * d[1] - z[1] * d[0]] : z
    for (let k = 0; k < 3; k++) {
      J[k][i] = jv[k]
      J[3 + k][i] = r.t === 'R' ? z[k] : 0
    }
  })
  return J
}
export const det3 = (m: number[][]) =>
  m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
  m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
  m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
