import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

type Cls = 'A' | 'B' | 'AB'
export default function L11OutputStage() {
  const [cls, setCls] = useState<Cls>('B')
  const [v, set] = useVals({ Vp: 8, Vbias: 0.35 })
  const Vcc = 12,
    RL = 100,
    Iq = Vcc / RL
  // transfer: output as function of input
  const f = (x: number) => {
    if (cls === 'A') return Math.max(-Iq * RL * 0.98, Math.min(Vcc - 0.3, x))
    const dead = cls === 'B' ? 0.7 : (2 * (0.7 - v.Vbias)) / 2
    const s = Math.sign(x),
      a = Math.abs(x)
    return Math.max(-Vcc, Math.min(Vcc, s * Math.max(0, a - dead)))
  }
  const n = 400,
    th = lin(0, 2 * Math.PI, n),
    vin = th.map((t) => v.Vp * Math.sin(t)),
    vo = vin.map(f)
  const PL = vo.reduce((a, x) => a + (x * x) / RL, 0) / (n + 1)
  const Psup = cls === 'A' ? 2 * Vcc * Iq : vo.reduce((a, x) => a + (Math.abs(x) / RL) * Vcc, 0) / (n + 1)
  const eta = PL / Psup
  // harmonic analysis: fundamental vs total
  let a1 = 0,
    b1 = 0
  for (let k = 0; k < n; k++) {
    a1 += vo[k] * Math.sin(th[k])
    b1 += vo[k] * Math.cos(th[k])
  }
  const fund = (2 / n) * Math.hypot(a1, b1),
    rms = Math.sqrt(vo.slice(0, n).reduce((a, x) => a + x * x, 0) / n) * Math.SQRT2
  const thd = fund > 1e-6 ? (100 * Math.sqrt(Math.max(0, rms * rms - fund * fund))) / fund : 0
  const xs = lin(-10, 10, 200)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 70, y: 24, w: W * 0.38, h: H - 80 },
      [
        { x: xs, y: xs.map(f), color: C.blue, label: 'transfer v_o(v_i)' },
        { x: xs, y: xs, color: C.axis, label: 'ideal', dash: [4, 4] },
      ],
      { xlabel: 'input v_i [V]', ylabel: 'output [V]', xr: [-10, 10], yr: [-12, 12] },
    )
    plotBox(
      g,
      { x: 70 + W * 0.38 + 70, y: 24, w: W - (70 + W * 0.38 + 70) - 30, h: H - 80 },
      [
        { x: th, y: vin, color: C.axis, label: 'input' },
        { x: th, y: vo, color: C.orange, label: 'output' },
      ],
      { xlabel: 'ωt [rad]', xr: [0, 2 * Math.PI], yr: [-12, 12] },
    )
  }
  return (
    <Lab2D
      title="Power output stages: class A, B and AB"
      sub="efficiency versus crossover distortion"
      draw={draw}
      readout={`P_L=${fmt(PL, 2)}\\ \\text{W}\\quad P_{supply}=${fmt(Psup, 2)}\\ \\text{W}\\quad \\eta=${fmt(eta * 100, 1)}\\%\\quad \\text{THD}=${fmt(thd, 1)}\\%\\quad \\eta_{max}:\\ ${cls === 'A' ? '25\\%' : '\\pi/4=78.5\\%'}`}
      controls={
        <>
          <Choice
            label="Amplifier class"
            value={cls}
            onChange={setCls}
            options={[
              ['A', 'Class A (follower)'],
              ['B', 'Class B (push–pull)'],
              ['AB', 'Class AB'],
            ]}
          />
          <Slider
            label="V_p"
            name="input amplitude"
            def="Peak input voltage (rails ±12 V, R_L = 100 Ω)."
            value={v.Vp}
            min={0.5}
            max={12}
            step={0.5}
            unit=" V"
            onChange={(x) => set('Vp', x)}
          />
          <Slider
            label="V_{bias}"
            name="AB bias per junction"
            def="Bias across each base–emitter junction (class AB only); 0.7 V removes the dead zone."
            value={v.Vbias}
            min={0}
            max={0.7}
            step={0.01}
            unit=" V"
            onChange={(x) => set('Vbias', x)}
          />
          <Note>
            Class A conducts all the time: linear but wasteful — at best 25 % efficient because the bias
            current flows even with no signal. Class B push–pull (one transistor per half cycle) approaches
            π/4 = 78.5 % but each transistor needs 0.7 V before it turns on, giving a dead zone and crossover
            distortion. Class AB biases both transistors just on: nearly class-B efficiency with class-A-like
            linearity. Slide V_bias from 0 to 0.7 V and watch the THD fall.
          </Note>
        </>
      }
    />
  )
}
