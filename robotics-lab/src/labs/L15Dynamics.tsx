import { reducedMotion } from '@shared/three/useClock'
import { useRef, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Plot } from '@shared/components/Plot'
import { Arm } from '../components/three'
import { useRaf, useVals } from '@shared/vals'
import { D2R, R2D, num, rot, type JointRow } from '../lib/math'

const g = 9.81,
  L1 = 1.2,
  L2 = 1.0
const rows: JointRow[] = [
  { t: 'R', th: 0, d: 0, a: L1, al: 0, lo: -180, hi: 180 },
  { t: 'R', th: 0, d: 0, a: L2, al: 0, lo: -180, hi: 180 },
]
const base = rot('x', Math.PI / 2) // arm plane = vertical x–z plane

type Par = {
  m1: number
  m2: number
  b: number
  mode: string
  t1: number
  t2: number
  d1: number
  d2: number
  kp: number
  kd: number
}
function dyn(q: number[], p: Par) {
  const { m1, m2 } = p,
    lc1 = L1 / 2,
    lc2 = L2 / 2,
    I1 = (m1 * L1 * L1) / 12,
    I2 = (m2 * L2 * L2) / 12
  const c2 = Math.cos(q[1]),
    s2 = Math.sin(q[1]),
    c12 = Math.cos(q[0] + q[1])
  const M12 = m2 * (lc2 * lc2 + L1 * lc2 * c2) + I2
  return {
    M: [
      [m1 * lc1 * lc1 + I1 + m2 * (L1 * L1 + lc2 * lc2 + 2 * L1 * lc2 * c2) + I2, M12],
      [M12, m2 * lc2 * lc2 + I2],
    ],
    h: m2 * L1 * lc2 * s2,
    G: [(m1 * lc1 + m2 * L1) * g * Math.cos(q[0]) + m2 * lc2 * g * c12, m2 * lc2 * g * c12],
    P: m1 * g * lc1 * Math.sin(q[0]) + m2 * g * (L1 * Math.sin(q[0]) + lc2 * Math.sin(q[0] + q[1])),
  }
}
function torque(q: number[], w: number[], p: Par, gc: boolean): number[] {
  if (p.mode === 'torque') return [p.t1, p.t2]
  if (p.mode !== 'pd') return [0, 0]
  const G = dyn(q, p).G
  const t = [p.kp * (p.d1 * D2R - q[0]) - p.kd * w[0], p.kp * (p.d2 * D2R - q[1]) - p.kd * w[1]]
  return gc ? [t[0] + G[0], t[1] + G[1]] : t
}
function acc(q: number[], w: number[], p: Par, gc: boolean): number[] {
  const d = dyn(q, p),
    t = torque(q, w, p, gc),
    h = d.h
  const r0 = t[0] - p.b * w[0] + h * (2 * w[0] * w[1] + w[1] * w[1]) - d.G[0]
  const r1 = t[1] - p.b * w[1] - h * w[0] * w[0] - d.G[1]
  const [[a, b], [, c]] = d.M,
    det = a * c - b * b
  return [(c * r0 - b * r1) / det, (-b * r0 + a * r1) / det]
}
/** One RK4 step of (q, w). */
function step(q: number[], w: number[], dt: number, p: Par, gc: boolean): [number[], number[]] {
  const f = (qq: number[], ww: number[]) => ({ dq: ww, dw: acc(qq, ww, p, gc) })
  const add = (x: number[], y: number[], k: number) => x.map((v, i) => v + y[i] * k)
  const k1 = f(q, w),
    k2 = f(add(q, k1.dq, dt / 2), add(w, k1.dw, dt / 2)),
    k3 = f(add(q, k2.dq, dt / 2), add(w, k2.dw, dt / 2)),
    k4 = f(add(q, k3.dq, dt), add(w, k3.dw, dt))
  return [
    q.map((x, i) => x + (dt / 6) * (k1.dq[i] + 2 * k2.dq[i] + 2 * k3.dq[i] + k4.dq[i])),
    w.map((x, i) => x + (dt / 6) * (k1.dw[i] + 2 * k2.dw[i] + 2 * k3.dw[i] + k4.dw[i])),
  ]
}

export default function L15Dynamics() {
  const [p, set] = useVals<Par>({
    m1: 3,
    m2: 2,
    b: 0,
    mode: 'free',
    t1: 0,
    t2: 0,
    d1: 30,
    d2: 40,
    kp: 120,
    kd: 20,
  })
  const [gc, setGc] = useState(false)
  const [run, setRun] = useState(() => !reducedMotion())
  const sim = useRef({ q: [0.5, 0.3], w: [0, 0], t: 0, hist: [] as [number, number, number][] })
  const [, force] = useState(0)
  const pr = useRef(p)
  pr.current = p
  const gcr = useRef(gc)
  gcr.current = gc
  useRaf(() => {
    const s = sim.current
    for (let i = 0; i < 4; i++) {
      ;[s.q, s.w] = step(s.q, s.w, 1 / 240, pr.current, gcr.current)
      s.t += 1 / 240
    }
    s.hist.push([s.t, s.q[0] * R2D, s.q[1] * R2D])
    if (s.hist.length > 600) s.hist.shift()
    force((n) => n + 1)
  }, run)
  const { q, w, hist } = sim.current
  const d = dyn(q, p),
    tq = torque(q, w, p, gc)
  const K =
    0.5 * (w[0] * (d.M[0][0] * w[0] + d.M[0][1] * w[1]) + w[1] * (d.M[1][0] * w[0] + d.M[1][1] * w[1]))
  return (
    <Lab
      title="2R arm dynamics simulator (vertical plane, gravity down)"
      cam={{ dist: 7, az: -80, el: 12, target: [0.8, 0, 0.2] }}
      readout={`K=${num(K, 1)}\\,\\text{J},\\ P=${num(d.P, 1)}\\,\\text{J},\\ K+P=${num(K + d.P, 1)}\\,\\text{J}\\qquad \\tau=(${tq.map((x) => num(x, 1)).join(',\\ ')})\\,\\text{N m},\\ \\ G=(${d.G.map((x) => num(x, 1)).join(',\\ ')})`}
      below={
        hist.length > 2 ? (
          <Plot
            xlabel="t [s]"
            series={[
              { x: hist.map((h) => h[0]), y: hist.map((h) => h[1]), label: 'q1 [deg]' },
              { x: hist.map((h) => h[0]), y: hist.map((h) => h[2]), label: 'q2 [deg]' },
            ]}
          />
        ) : null
      }
      controls={
        <>
          <Slider
            label="m_1"
            value={p.m1}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('m1', x)}
          />
          <Slider
            label="m_2"
            value={p.m2}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('m2', x)}
          />
          <Slider
            label="\text{damping } b"
            value={p.b}
            min={0}
            max={3}
            step={0.05}
            unit=""
            onChange={(x) => set('b', x)}
          />
          <Choice
            label="Joint torques"
            value={p.mode as 'free' | 'torque' | 'pd'}
            options={[
              ['free', 'free (τ = 0)'],
              ['torque', 'constant torque'],
              ['pd', 'PD to target'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider label="\tau_1" value={p.t1} min={-30} max={30} unit=" N·m" onChange={(x) => set('t1', x)} />
          <Slider label="\tau_2" value={p.t2} min={-30} max={30} unit=" N·m" onChange={(x) => set('t2', x)} />
          <Slider label="q_{d1}" value={p.d1} min={-180} max={180} onChange={(x) => set('d1', x)} />
          <Slider label="q_{d2}" value={p.d2} min={-170} max={170} onChange={(x) => set('d2', x)} />
          <Slider label="K_p" value={p.kp} min={5} max={300} unit="" onChange={(x) => set('kp', x)} />
          <Slider label="K_d" value={p.kd} min={0} max={60} unit="" onChange={(x) => set('kd', x)} />
          <Btn on={gc} onClick={() => setGc(!gc)}>
            Gravity comp: {gc ? 'on' : 'off'}
          </Btn>
          <Btn onClick={() => setRun(!run)}>{run ? '⏸ Pause' : '▶ Run'}</Btn>
          <Btn
            onClick={() => {
              sim.current = { q: [0.5, 0.3], w: [0, 0], t: 0, hist: [] }
            }}
          >
            Reset pose
          </Btn>
          <Btn
            onClick={() => {
              sim.current.w = [
                sim.current.w[0] + (Math.random() - 0.5) * 6,
                sim.current.w[1] + (Math.random() - 0.5) * 6,
              ]
            }}
          >
            Kick
          </Btn>
          <Note>With damping 0 and free mode, K + P stays constant (energy conservation).</Note>
        </>
      }
    >
      <Arm rows={rows} q={q} base={base} frameLen={0.25} linkR={0.07} />
      {p.mode === 'pd' && (
        <Arm
          rows={rows}
          q={[p.d1 * D2R, p.d2 * D2R]}
          base={base}
          frames={false}
          ghost
          linkR={0.03}
          color="#3ddc84"
        />
      )}
    </Lab>
  )
}
