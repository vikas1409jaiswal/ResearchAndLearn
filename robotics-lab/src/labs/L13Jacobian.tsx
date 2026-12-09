import { useState } from 'react'
import { Btn, Slider } from '../components/Controls'
import { Lab } from '../components/Lab'
import { Arm, Arrow, Frame } from '../components/three'
import { col, fkChain, num, pos, qFromUI, matTex, type Mat4, type Vec3 } from '../lib/math'
import { PRESETS } from '../lib/presets'

/** Geometric Jacobian (6×n) from DH frames. */
function jac(rows: typeof PRESETS.articulated.rows, Ts: Mat4[]): number[][] {
  const n = rows.length, p = pos(Ts[n]), J: number[][] = Array.from({ length: 6 }, () => [])
  rows.forEach((r, i) => {
    const z = col(Ts[i], 2), o = pos(Ts[i]), d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]
    const jv = r.t === 'R' ? [z[1] * d[2] - z[2] * d[1], z[2] * d[0] - z[0] * d[2], z[0] * d[1] - z[1] * d[0]] : z
    for (let k = 0; k < 3; k++) { J[k][i] = jv[k]; J[3 + k][i] = r.t === 'R' ? z[k] : 0 }
  })
  return J
}
const det3 = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])

export default function L13Jacobian() {
  const [mode, setMode] = useState<'2r' | '3r'>('2r')
  const P = PRESETS[mode === '2r' ? 'planar2R' : 'articulated']
  const n = P.rows.length
  const [u, setU] = useState<Record<string, number[]>>({ '2r': PRESETS.planar2R.q0, '3r': PRESETS.articulated.q0 })
  const [dq, setDq] = useState<number[]>([0.5, 0.3, 0.3])
  const ui = u[mode]
  const Ts = fkChain(P.rows, qFromUI(P.rows, ui))
  const J = jac(P.rows, Ts), p = pos(Ts[n])
  const tv = [0, 1, 2].map((k) => J[k].reduce((a, x, i) => a + x * dq[i], 0)) as Vec3
  const E = [0, 1, 2].map((k) => [0, 1, 2].map((j) => (J[k][j] ?? 0) * 0.5))
  const T: Mat4 = [...E[0], p[0], ...E[1], p[1], ...E[2], p[2], 0, 0, 0, 1]
  const w = n === 2 ? Math.abs(J[0][0] * J[1][1] - J[0][1] * J[1][0]) : Math.abs(det3([J[0], J[1], J[2]]))
  const len = Math.hypot(...tv)
  const wt = w < 0.05 ? `\\color{#e5484d}{w=${w.toFixed(3)}\\ \\text{(near singular!)}}` : `w=${w.toFixed(3)}`
  const setQ = (i: number, x: number) => setU((s) => ({ ...s, [mode]: s[mode].map((v, j) => (j === i ? x : v)) }))
  return (
    <Lab title="Jacobian, tip velocity and manipulability ellipsoid" cam={{ dist: 7.5, az: -60, el: 30, target: [0.5, 0, 1] }}
      readout={`J_v=${matTex(J.slice(0, n === 2 ? 2 : 3))}\\qquad \\dot x=J\\dot q=(${tv.map((x) => num(x, 2)).join(',\\ ')})^T\\qquad |\\det J|=${wt}`}
      controls={<>
        <Btn on={mode === '2r'} onClick={() => setMode('2r')}>Planar 2R</Btn>
        <Btn on={mode === '3r'} onClick={() => setMode('3r')}>Articulated 3R</Btn>
        {P.rows.map((r, i) => <Slider key={mode + 'q' + i} label={`\\theta_${i + 1}`} value={ui[i]} min={r.lo} max={r.hi} onChange={(x) => setQ(i, x)} />)}
        {P.rows.map((_, i) => <Slider key={mode + 'w' + i} label={`\\dot\\theta_${i + 1}`} value={dq[i]} min={-2} max={2} step={0.1} unit=" rad/s" onChange={(x) => setDq((d) => d.map((v, j) => (j === i ? x : v)))} />)}
        <Btn onClick={() => setQ(mode === '2r' ? 1 : 2, 0)}>go to singularity</Btn>
      </>}>
      <Arm rows={P.rows} q={qFromUI(P.rows, ui)} frameLen={0.25} linkR={0.06} />
      <group position={p}><Arrow dir={len > 1e-6 ? ([tv[0] / len, tv[1] / len, tv[2] / len] as Vec3) : [1, 0, 0]} len={len * 0.6} color="#ffe066" th={0.03} head={0.12} /></group>
      <Frame T={T}><mesh><sphereGeometry args={[1, 32, 20]} /><meshLambertMaterial color="#4de3e3" transparent opacity={0.35} /></mesh></Frame>
    </Lab>
  )
}
