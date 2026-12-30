import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, plotBox } from '@shared/draw'

const l1 = 1,
  l2 = 0.8,
  g0 = 9.81
/** Planar 2R with point masses at the link ends (Craig Ch. 6 example). Returns M, h(q,qd)=V+G. */
function model(m1: number, m2: number, q: number[], w: number[]) {
  const c2 = Math.cos(q[1]),
    s2 = Math.sin(q[1]),
    c1 = Math.cos(q[0]),
    c12 = Math.cos(q[0] + q[1])
  const M11 = m2 * l2 * l2 + 2 * m2 * l1 * l2 * c2 + (m1 + m2) * l1 * l1,
    M12 = m2 * l2 * l2 + m2 * l1 * l2 * c2,
    M22 = m2 * l2 * l2
  const h1 =
    -m2 * l1 * l2 * s2 * w[1] * w[1] -
    2 * m2 * l1 * l2 * s2 * w[0] * w[1] +
    m2 * l2 * g0 * c12 +
    (m1 + m2) * l1 * g0 * c1
  const h2 = m2 * l1 * l2 * s2 * w[0] * w[0] + m2 * l2 * g0 * c12
  return { M11, M12, M22, h1, h2 }
}
const traj = (t: number, q1: number) => {
  // cubic from 0 → q1 over 1 s, then hold
  const s = Math.min(t, 1),
    p = 3 * s * s - 2 * s ** 3,
    d = t < 1 ? 6 * s - 6 * s * s : 0,
    a = t < 1 ? 6 - 12 * s : 0
  return { p: p * q1, d: d * q1, a: a * q1 }
}

function sim(p: { wn: number; err: number; pay: number; mode: string; kp: number; kd: number }) {
  const m1 = 4,
    m2 = 2,
    dt = 0.001,
    T = 3
  const q = [0, 0],
    w = [0, 0]
  const t: number[] = [],
    e1: number[] = [],
    e2: number[] = [],
    u1: number[] = [],
    u2: number[] = []
  const Q = [1.0, 1.6]
  for (let k = 0; k < T / dt; k++) {
    const time = k * dt
    const r = [traj(time, Q[0]), traj(time, Q[1])]
    const e = [r[0].p - q[0], r[1].p - q[1]],
      ed = [r[0].d - w[0], r[1].d - w[1]]
    let tau: number[]
    if (p.mode === 'pd') tau = [p.kp * e[0] + p.kd * ed[0], p.kp * e[1] + p.kd * ed[1]]
    else {
      // computed torque using an estimate of the masses
      const est = model(m1 * (1 + p.err), m2 * (1 + p.err), q, w)
      const kp = p.wn * p.wn,
        kv = 2 * p.wn
      const a = [r[0].a + kv * ed[0] + kp * e[0], r[1].a + kv * ed[1] + kp * e[1]]
      tau = [est.M11 * a[0] + est.M12 * a[1] + est.h1, est.M12 * a[0] + est.M22 * a[1] + est.h2]
    }
    const tr = model(m1, m2 + p.pay, q, w) // plant carries an unmodelled payload at the tip
    const rhs = [tau[0] - tr.h1, tau[1] - tr.h2],
      det = tr.M11 * tr.M22 - tr.M12 * tr.M12
    const a1 = (tr.M22 * rhs[0] - tr.M12 * rhs[1]) / det,
      a2 = (-tr.M12 * rhs[0] + tr.M11 * rhs[1]) / det
    w[0] += a1 * dt
    w[1] += a2 * dt
    q[0] += w[0] * dt
    q[1] += w[1] * dt
    if (k % 6 === 0) {
      t.push(time)
      e1.push(e[0])
      e2.push(e[1])
      u1.push(tau[0])
      u2.push(tau[1])
    }
  }
  return { t, e1, e2, u1, u2 }
}

export default function L34ComputedTorque() {
  const [v, set] = useVals({ mode: 'ct', wn: 20, err: 0, pay: 0, kp: 300, kd: 40 })
  const r = useMemo(() => sim(v), [v])
  const rms = (a: number[]) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const m = 56,
      hh = (h - 3 * 30) / 2
    plotBox(
      g,
      { x: m, y: 20, w: w - m - 16, h: hh },
      [
        { x: r.t, y: r.e1, color: C.blue, label: 'e₁ [rad]' },
        { x: r.t, y: r.e2, color: C.orange, label: 'e₂ [rad]' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: m, y: 20 + hh + 44, w: w - m - 16, h: hh },
      [
        { x: r.t, y: r.u1, color: C.blue, label: 'τ₁ [N·m]' },
        { x: r.t, y: r.u2, color: C.orange, label: 'τ₂ [N·m]' },
      ],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Computed-torque control of a 2R arm"
      sub="τ = M̂(q)(q̈_d + K_v ė + K_p e) + V̂ + Ĝ"
      draw={draw}
      readout={`\\text{RMS error}\\ (e_1,e_2)=(${num(rms(r.e1), 4)},\\ ${num(rms(r.e2), 4)})\\ \\text{rad}\\qquad \\text{mode: ${v.mode === 'ct' ? 'computed torque' : 'independent PD'}}`}
      controls={
        <>
          <Choice
            label="Controller"
            value={v.mode}
            options={[
              ['ct', 'computed torque'],
              ['pd', 'independent PD'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider
            label="\omega_n"
            name="closed-loop bandwidth"
            def="Computed torque makes the error obey ë + 2ωₙė + ωₙ²e = 0 (critically damped, K_p = ωₙ², K_v = 2ωₙ)."
            value={v.wn}
            min={5}
            max={60}
            unit=" rad/s"
            onChange={(x) => set('wn', x)}
          />
          <Slider
            label="\epsilon"
            name="model error"
            def="Relative error of the mass estimates used inside the controller (+50 % means the controller thinks the links are 1.5× heavier)."
            value={v.err * 100}
            min={-50}
            max={50}
            unit=" %"
            onChange={(x) => set('err', x / 100)}
          />
          <Slider
            label="m_{pay}"
            name="unmodelled payload"
            def="Extra mass at the tip that the controller does not know about."
            value={v.pay}
            min={0}
            max={4}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('pay', x)}
          />
          <Slider
            label="K_p"
            name="PD stiffness"
            def="Joint-space proportional gain for the independent-PD mode (N·m/rad)."
            value={v.kp}
            min={50}
            max={800}
            unit=""
            onChange={(x) => set('kp', x)}
          />
          <Slider
            label="K_d"
            name="PD damping"
            def="Joint-space derivative gain for the independent-PD mode."
            value={v.kd}
            min={5}
            max={100}
            unit=""
            onChange={(x) => set('kd', x)}
          />
          <Note>
            With a perfect model the computed-torque error is ~0: the nonlinear terms are cancelled and each
            joint becomes a unit-mass double integrator. Add model error or payload and the cancellation is
            imperfect; PD ignores the model entirely and pays with gravity sag and coupling errors.
          </Note>
        </>
      }
    />
  )
}
