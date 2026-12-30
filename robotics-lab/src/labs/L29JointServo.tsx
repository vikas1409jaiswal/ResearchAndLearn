import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, plotBox, text } from '@shared/draw'

/** Simulate a single link (inertia J) driven through PID with torque limit; semi-implicit Euler at 1 ms. */
function sim(p: {
  kp: number
  ki: number
  kd: number
  J: number
  grav: number
  fric: number
  umax: number
  step: number
  dist: number
  gcomp: boolean
}) {
  const T = 3,
    dt = 0.001,
    n = T / dt
  let th = 0,
    w = 0,
    I = 0,
    ePrev = p.step
  const t: number[] = [],
    y: number[] = [],
    u: number[] = [],
    r: number[] = []
  const ref = (time: number) => (time >= 0.2 ? p.step : 0)
  for (let k = 0; k < n; k++) {
    const time = k * dt,
      e = ref(time) - th,
      de = (e - ePrev) / dt
    ePrev = e
    const grav = p.grav * Math.sin(th) // 1 m link: m·g·l·sinθ folded into one number, gravity pulls toward θ=0 (link hangs)
    let U = p.kp * e + p.ki * I + p.kd * de + (p.gcomp ? p.grav * Math.sin(ref(time)) : 0)
    const sat = Math.max(-p.umax, Math.min(p.umax, U))
    if (sat === U || Math.sign(e) !== Math.sign(U)) I += e * dt // simple anti-windup
    U = sat
    const d = time > 1.8 && time < 1.85 ? p.dist : 0
    const fr = p.fric * w + 0.3 * p.fric * Math.tanh(w * 50)
    const a = (U - grav - fr + d) / p.J
    w += a * dt
    th += w * dt
    if (k % 6 === 0) {
      t.push(time)
      y.push(th)
      u.push(U)
      r.push(ref(time))
    }
  }
  return { t, y, u, r }
}

export default function L29JointServo() {
  const [v, set] = useVals({
    kp: 60,
    ki: 40,
    kd: 8,
    J: 1,
    grav: 6,
    fric: 0.5,
    umax: 40,
    step: 1,
    dist: 0,
    gc: 'off',
  })
  const res = useMemo(() => sim({ ...v, gcomp: v.gc === 'on' }), [v])
  const final = res.y[res.y.length - 1],
    peak = Math.max(...res.y)
  const os = v.step > 0 ? Math.max(0, ((peak - v.step) / v.step) * 100) : 0
  const band = 0.02 * Math.abs(v.step)
  let ts = NaN
  for (let i = res.y.length - 1; i >= 0; i--)
    if (Math.abs(res.y[i] - v.step) > band) {
      ts = i < res.y.length - 1 ? res.t[i + 1] - 0.2 : NaN
      break
    }
  const draw = (gx: CanvasRenderingContext2D, w: number, h: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, w, h)
    const m = 52,
      hh = (h - 3 * 30) / 2
    plotBox(
      gx,
      { x: m, y: 20, w: w - m - 16, h: hh },
      [
        { x: res.t, y: res.r, color: C.green, dash: [5, 4], label: 'reference' },
        { x: res.t, y: res.y, color: C.blue, label: 'θ [rad]' },
      ],
      { xlabel: 't [s]' },
    )
    plotBox(
      gx,
      { x: m, y: 20 + hh + 44, w: w - m - 16, h: hh },
      [{ x: res.t, y: res.u, color: C.orange, label: 'motor torque u [N·m]' }],
      { xlabel: 't [s]' },
    )
    text(gx, `final error ${num(v.step - final, 3)} rad`, w - 20, 16, C.text, 12, 'right')
  }
  return (
    <Lab2D
      title="Joint servo: PID position control of one link"
      sub="u = Kp e + Ki ∫e + Kd ė"
      draw={draw}
      readout={`J\\ddot\\theta=u-mgl\\sin\\theta-b\\dot\\theta\\qquad \\text{overshoot}=${num(os, 1)}\\%,\\ \\ t_s(2\\%)=${Number.isNaN(ts) ? '\\text{not settled}' : num(ts, 2) + '\\ \\text{s}'},\\ \\ e_{ss}=${num(v.step - final, 3)}\\ \\text{rad}`}
      controls={
        <>
          <Slider
            label="K_p"
            name="proportional gain"
            def="Torque per radian of error. Larger = faster and stiffer, but more overshoot."
            value={v.kp}
            min={5}
            max={300}
            unit=""
            onChange={(x) => set('kp', x)}
          />
          <Slider
            label="K_i"
            name="integral gain"
            def="Torque per radian-second of accumulated error. Removes the steady-state error caused by gravity or friction, at the cost of overshoot."
            value={v.ki}
            min={0}
            max={200}
            unit=""
            onChange={(x) => set('ki', x)}
          />
          <Slider
            label="K_d"
            name="derivative gain"
            def="Damping: torque opposing velocity. Reduces overshoot; too much amplifies noise and slows the response."
            value={v.kd}
            min={0}
            max={40}
            unit=""
            onChange={(x) => set('kd', x)}
          />
          <Slider
            label="J"
            name="link inertia"
            def="Reflected inertia (kg·m²) seen by the motor. Heavier or longer links make the loop slower and more oscillatory."
            value={v.J}
            min={0.2}
            max={5}
            step={0.1}
            unit=""
            onChange={(x) => set('J', x)}
          />
          <Slider
            label="mgl"
            name="gravity load"
            def="Peak gravity torque m·g·l on the joint. Acts like a constant offset the controller must fight, so P-only control sags."
            value={v.grav}
            min={0}
            max={20}
            step={0.5}
            unit=" N·m"
            onChange={(x) => set('grav', x)}
          />
          <Slider
            label="b"
            name="friction"
            def="Viscous plus Coulomb friction coefficient: dissipates energy, but also causes stick near the target."
            value={v.fric}
            min={0}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('fric', x)}
          />
          <Slider
            label="u_{max}"
            name="torque limit"
            def="Motor saturation. Large steps hit the limit; with integral action this causes windup unless prevented."
            value={v.umax}
            min={5}
            max={100}
            unit=" N·m"
            onChange={(x) => set('umax', x)}
          />
          <Slider
            label="\theta_{step}"
            name="step size"
            def="Size of the commanded step in radians (applied at t = 0.2 s)."
            value={v.step}
            min={0.2}
            max={2}
            step={0.1}
            unit=" rad"
            onChange={(x) => set('step', x)}
          />
          <Slider
            label="d"
            name="disturbance"
            def="A 50 ms torque pulse at t = 1.8 s (a bump). Watch how quickly the loop recovers."
            value={v.dist}
            min={0}
            max={60}
            unit=" N·m"
            onChange={(x) => set('dist', x)}
          />
          <Choice
            label="Gravity compensation"
            value={v.gc as 'on' | 'off'}
            options={[
              ['off', 'no gravity comp'],
              ['on', 'gravity feed-forward'],
            ]}
            onChange={(x) => set('gc', x)}
          />
          <Note>
            Start with K_i=0: the joint stops short (steady-state error from gravity). Add K_i to remove it,
            then K_d to tame the overshoot. Or use gravity feed-forward (the same idea as gravity compensation
            in <LessonLink id="15" />
            ).
          </Note>
        </>
      }
    />
  )
}
