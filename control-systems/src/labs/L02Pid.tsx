import { useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

type Plant = 'mass' | 'motor' | 'thermal' | 'pendulum'
const PLANTS: Record<Plant, [string, string]> = {
  mass: ['Mass–spring–damper', 'G = 1/(s² + 0.6s + 2): position of a lightly damped mass'],
  motor: ['DC motor speed', 'G = 2/(0.5s + 1): first-order lag'],
  thermal: ['Furnace with dead time', 'G = e^{−s}/(2s + 1): a transport delay of 1 s'],
  pendulum: ['Inverted pendulum (unstable)', 'G = 1/(s² − 4): open-loop unstable'],
}
interface Res {
  t: number[]
  y: number[]
  u: number[]
  r: number[]
}
function simulate(plant: Plant, Kp: number, Ki: number, Kd: number, dist: boolean, sat: boolean): Res {
  const dt = 0.005,
    T = 14,
    n = Math.round(T / dt),
    out: Res = { t: [], y: [], u: [], r: [] }
  let x1 = 0,
    x2 = 0,
    I = 0,
    dfilt = 0,
    prevE = 0
  const delayBuf: number[] = new Array(Math.round(1 / dt)).fill(0)
  for (let k = 0; k < n; k++) {
    const t = k * dt,
      r = t >= 1 ? 1 : 0
    const y = plant === 'mass' || plant === 'pendulum' ? x1 : x1
    const e = r - y
    I += e * dt
    const dRaw = (e - prevE) / dt
    dfilt += (dRaw - dfilt) * Math.min(1, dt * 30)
    prevE = e
    let u = Kp * e + Ki * I + Kd * dfilt
    if (sat) {
      const us = Math.max(-10, Math.min(10, u))
      if (us !== u && Ki) I -= ((u - us) / Ki) * dt * 10
      u = us
    }
    const d = dist && t >= 8 ? -0.5 : 0
    const uu = u + d
    if (plant === 'mass') {
      const a = -2 * x1 - 0.6 * x2 + uu
      x2 += a * dt
      x1 += x2 * dt
    } else if (plant === 'motor') x1 += ((-x1 + 2 * uu) / 0.5) * dt
    else if (plant === 'thermal') {
      delayBuf.push(uu)
      const ud = delayBuf.shift()!
      x1 += ((-x1 + ud) / 2) * dt
    } else {
      const a = 4 * x1 + uu
      x2 += a * dt
      x1 += x2 * dt
    }
    if (!Number.isFinite(x1) || Math.abs(x1) > 1e4) {
      x1 = Math.sign(x1) * 1e4
    }
    if (k % 4 === 0) {
      out.t.push(t)
      out.y.push(Math.max(-5, Math.min(5, x1)))
      out.u.push(u)
      out.r.push(r)
    }
  }
  return out
}
export default function L02Pid() {
  const [plant, setPlant] = useState<Plant>('mass')
  const [Kp, setKp] = useState(6),
    [Ki, setKi] = useState(3),
    [Kd, setKd] = useState(1)
  const [dist, setDist] = useState(true),
    [sat, setSat] = useState(false)
  const R = simulate(plant, Kp, Ki, Kd, dist, sat)
  const after = R.y.filter((_, i) => R.t[i] >= 1 && R.t[i] < 8)
  const peak = Math.max(...after, 0),
    final = R.y[Math.floor((R.y.length * 7.9) / 14)]
  const OS = Math.max(0, (peak - 1) * 100),
    ess = Math.abs(1 - final)
  let IAE = 0
  R.y.forEach((y, i) => {
    if (R.t[i] >= 1) IAE += Math.abs(1 - y) * 0.02
  })
  const unstable = Math.abs(R.y[R.y.length - 1]) >= 4.9
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const h1 = (H - 110) * 0.6
    plotBox(
      g,
      { x: 60, y: 24, w: W - 90, h: h1 },
      [
        { x: R.t, y: R.r, color: C.axis, label: 'setpoint', dash: [4, 4] },
        { x: R.t, y: R.y, color: C.blue, label: 'output y' },
      ],
      { yr: [-0.5, 2] },
    )
    plotBox(
      g,
      { x: 60, y: 24 + h1 + 36, w: W - 90, h: H - 110 - h1 - 36 + 40 },
      [{ x: R.t, y: R.u, color: C.orange, label: 'control u' }],
      { xlabel: 'time (s)' },
    )
    if (unstable) text(g, 'UNSTABLE — output diverges', W / 2, 80, C.red, 18, 'center')
    if (dist) text(g, 'load disturbance at 8 s', W - 150, 44 + h1 * 0.9, C.purple, 11)
  }
  return (
    <Lab2D
      title="PID control playground"
      sub="step setpoint at t = 1 s · disturbance at t = 8 s"
      draw={draw}
      readout={`u(t)=K_p\\,e+K_i\\!\\int e\\,dt+K_d\\dfrac{de}{dt}\\quad \\text{overshoot}=${OS.toFixed(0)}\\%\\quad e_{ss}=${ess.toFixed(3)}\\quad \\text{IAE}=${IAE.toFixed(2)}`}
      controls={
        <>
          <Choice
            label="Plant"
            value={plant}
            options={(Object.keys(PLANTS) as Plant[]).map((k) => [k, PLANTS[k][0]] as [Plant, string])}
            onChange={setPlant}
          />
          <div style={{ fontSize: 12, color: '#9db0d4', marginBottom: 6 }}>{PLANTS[plant][1]}</div>
          <Slider
            label="K_p"
            value={Kp}
            min={0}
            max={30}
            step={0.5}
            unit=""
            name="proportional gain"
            def="Reacts to the present error. Larger Kp is faster but can overshoot and, with delay or lag, become unstable."
            onChange={setKp}
          />
          <Slider
            label="K_i"
            value={Ki}
            min={0}
            max={30}
            step={0.5}
            unit=""
            name="integral gain"
            def="Accumulates past error; removes steady-state error and rejects constant disturbances, at the cost of overshoot."
            onChange={setKi}
          />
          <Slider
            label="K_d"
            value={Kd}
            min={0}
            max={10}
            step={0.1}
            unit=""
            name="derivative gain"
            def="Reacts to the rate of change of the error; adds damping and anticipates overshoot, but amplifies noise."
            onChange={setKd}
          />
          <Btn on={dist} onClick={() => setDist(!dist)}>
            Disturbance {dist ? 'ON' : 'OFF'}
          </Btn>
          <Btn on={sat} onClick={() => setSat(!sat)}>
            Actuator limit ±10 {sat ? 'ON' : 'OFF'}
          </Btn>
          <Note>
            Start with P only (Ki = Kd = 0): note the steady-state error on the mass–spring plant. Add Ki to
            remove it, add Kd to tame the overshoot. On the delayed furnace large Kp oscillates; the unstable
            pendulum needs Kp &gt; 4 just to stand up.
          </Note>
        </>
      }
    />
  )
}
