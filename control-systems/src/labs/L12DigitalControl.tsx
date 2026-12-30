import { useMemo, useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { tfSim } from '../lib/tf'

const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '—')
/** Plant 1/(s(s+1)): x1 = y, x2 = y'. Controller updates every Ts (zero-order hold); plant integrated at 0.5 ms. */
function digital(K: number, Td: number, Ts: number, bits: number, T = 8) {
  const dt = 0.0005,
    n = Math.round(T / dt)
  let y = 0,
    w = 0,
    u = 0,
    eprev = 0,
    next = 0
  const t: number[] = [],
    Y: number[] = [],
    U: number[] = []
  const q = bits >= 12 ? 0 : (2 * 1.5) / 2 ** bits // ADC range ±1.5
  for (let i = 0; i <= n; i++) {
    const tt = i * dt
    if (tt >= next - 1e-12) {
      const ym = q ? Math.round(y / q) * q : y,
        e = 1 - ym
      u = Math.max(-20, Math.min(20, K * (e + (Td * (e - eprev)) / Ts)))
      eprev = e
      next += Ts
    }
    if (i % 20 === 0) {
      t.push(tt)
      Y.push(y)
      U.push(u)
    }
    const a = u - w // y'' + y' = u
    w += a * dt
    y += w * dt
    if (!Number.isFinite(y) || Math.abs(y) > 1e6) {
      y = NaN
      break
    }
  }
  return { t, y: Y, u: U }
}
export default function L12DigitalControl() {
  const [K, setK] = useState(6),
    [Td, setTd] = useState(0.3),
    [Ts, setTs] = useState(0.05),
    [bits, setBits] = useState(12),
    [show, setShow] = useState<'y' | 'u'>('y')
  const d = useMemo(() => digital(K, Td, Ts, bits), [K, Td, Ts, bits])
  const ref = useMemo(() => tfSim([K * Td, K], [1, 1 + K * Td, K], () => 1, 8, 0.002, 8), [K, Td]) // continuous PD for comparison
  const tail = d.y.slice(-Math.floor(d.y.length / 5)),
    ok = tail.every((v) => Number.isFinite(v) && Math.abs(v - 1) < 0.06)
  const wb = Math.sqrt(K),
    ws = (2 * Math.PI) / Ts
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const dat = show === 'y' ? d.y : d.u
    plotBox(
      g,
      { x: 56, y: 22, w: W - 72, h: H - 100 },
      [
        ...(show === 'y'
          ? [
              { x: [0, 8], y: [1, 1], color: C.grid, dash: [4, 4] },
              { x: ref.t, y: ref.y, color: C.green, dash: [6, 3], label: 'ideal continuous PD' },
            ]
          : []),
        {
          x: d.t,
          y: dat.map((v) => (Number.isFinite(v) ? Math.max(-4, Math.min(5, v)) : 0)),
          color: C.blue,
          label: show === 'y' ? 'sampled-data output y(t)' : 'held control u(t)',
        },
      ],
      { xlabel: 't [s]', xr: [0, 8] },
    )
  }
  return (
    <Lab2D
      title="Digital control: sampling, zero-order hold and quantisation"
      sub="plant 1/(s(s+1)) · u[k] = K(e[k] + Td (e[k]−e[k−1])/Ts)"
      draw={draw}
      readout={`T_s=${f(Ts * 1000, 0)}\\text{ ms},\\ f_s=${f(1 / Ts, 0)}\\text{ Hz}\\qquad \\omega_s/\\omega_{bw}\\approx${f(ws / wb, 0)}\\ (\\text{rule of thumb: }\\ge 10\\text{–}20)\\qquad \\text{ZOH delay}\\approx T_s/2=${f(Ts * 500, 0)}\\text{ ms}\\qquad ${ok ? '\\text{settled}' : '\\text{oscillating / not settled}'}`}
      controls={
        <>
          <Slider
            label="K"
            name="proportional gain"
            def="Loop gain of the digital PD controller."
            value={K}
            min={1}
            max={60}
            step={1}
            unit=""
            onChange={setK}
          />
          <Slider
            label="T_d"
            name="derivative time"
            def="Derivative term computed by a backward difference of the sampled error; it supplies damping."
            value={Td}
            min={0}
            max={1}
            step={0.05}
            unit=" s"
            onChange={setTd}
          />
          <Slider
            label="T_s"
            name="sample time"
            def="Time between controller updates. The zero-order hold keeps u constant over Ts, which acts like a delay of about Ts/2 and erodes phase margin."
            value={Ts}
            min={0.005}
            max={0.5}
            step={0.005}
            unit=" s"
            onChange={setTs}
          />
          <Slider
            label="\text{bits}"
            name="ADC resolution"
            def="Resolution of the sensor's analogue-to-digital converter over ±1.5 range. 12 means effectively ideal. Few bits give a limit cycle (hunting) around the target."
            value={bits}
            min={3}
            max={12}
            step={1}
            unit=" bit"
            onChange={setBits}
          />
          <Choice
            label="Plotted signal"
            value={show}
            options={[
              ['y', 'show output'],
              ['u', 'show control signal'],
            ]}
            onChange={setShow}
          />
          <Note>
            Increase T<sub>s</sub>: the response drifts from the green ideal curve, rings, then sustained
            oscillation (the torque limit keeps it bounded) — sampling adds delay. Lower the bit count: the
            output stops exactly on the target and hunts (quantisation limit cycle). Raise K with a slow T
            <sub>s</sub> to find where it stops settling.
          </Note>
        </>
      }
    />
  )
}
