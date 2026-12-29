import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

const Vm = 325,
  fr = 50
function simulate(alphaDeg: number, R: number, L: number) {
  // single-phase fully-controlled bridge with R-L load (thyristors fire at α in each half-cycle)
  const w = 2 * Math.PI * fr,
    dt = 1 / (fr * 2000),
    cycles = 6,
    N = Math.round(cycles / (fr * dt))
  const al = (alphaDeg * Math.PI) / 180
  let i = 0,
    s = 0,
    nextFire = al,
    half = 0
  const ts: number[] = [],
    vo: number[] = [],
    io: number[] = [],
    vs: number[] = []
  let sumV = 0,
    sumI = 0,
    cnt = 0
  for (let k = 0; k < N; k++) {
    const t = k * dt,
      th = w * t
    if (th >= nextFire) {
      s = half % 2 === 0 ? 1 : -1
      half++
      nextFire += Math.PI
    }
    const v = Vm * Math.sin(th)
    const vout = s * v
    i += (dt * (vout - R * i)) / L
    if (i <= 0) {
      i = 0
      if (s !== 0) s = 0
    }
    const vo_ = s === 0 ? 0 : vout
    if (k > N / 2) {
      sumV += vo_
      sumI += i
      cnt++
    }
    if (k >= N - Math.round(2 / (fr * dt))) {
      ts.push((t - (N - Math.round(2 / (fr * dt))) * dt) * 1000)
      vo.push(vo_)
      io.push(i)
      vs.push(v)
    }
  }
  return { ts, vo, io, vs, Vavg: sumV / cnt, Iavg: sumI / cnt }
}
export default function L01Rectifier() {
  const [al, setAl] = useState(40),
    [R, setR] = useState(10),
    [Lm, setL] = useState(50)
  const L = Lm / 1000
  const sim = simulate(al, R, L)
  const ideal = ((2 * Vm) / Math.PI) * Math.cos((al * Math.PI) / 180)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const ph = (h - 130) / 2
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: ph },
      [
        { x: sim.ts, y: sim.vs, color: '#3a4a6b', label: 'supply' },
        { x: sim.ts, y: sim.vo, color: C.orange, label: 'output v_o' },
        { x: sim.ts, y: sim.ts.map(() => sim.Vavg), color: C.green, dash: [5, 4], label: 'average' },
      ],
      { xr: [0, 40], yr: [-Vm * 1.1, Vm * 1.1], ylabel: 'volts' },
    )
    plotBox(
      g,
      { x: 70, y: 24 + ph + 46, w: w - 110, h: ph },
      [{ x: sim.ts, y: sim.io, color: C.cyan, label: 'load current i_o' }],
      { xr: [0, 40], yr: [0, Math.max(5, ...sim.io) * 1.15], xlabel: 't (ms)', ylabel: 'amps' },
    )
  }
  const dcm = sim.io.some((v) => v < 1e-6)
  return (
    <Lab2D
      title="Single-phase fully controlled bridge rectifier (R–L load)"
      sub="thyristors fire at angle α; simulated 230 V, 50 Hz supply"
      draw={draw}
      readout={`V_o=${sim.Vavg.toFixed(0)}\\text{ V}\\ (\\text{ideal continuous: }\\tfrac{2V_m}{\\pi}\\cos\\alpha=${ideal.toFixed(0)}\\text{ V})\\quad I_o=${sim.Iavg.toFixed(1)}\\text{ A}\\quad ${dcm ? '\\text{discontinuous}' : '\\text{continuous}'}`}
      controls={
        <>
          <Slider
            label="α"
            value={al}
            min={0}
            max={150}
            step={5}
            unit="°"
            name="firing angle"
            def="Delay after the voltage zero-crossing before the thyristors are triggered."
            onChange={setAl}
          />
          <Slider
            label="R"
            value={R}
            min={2}
            max={50}
            step={1}
            unit=" Ω"
            name="load resistance"
            def="Resistive part of the load."
            onChange={setR}
          />
          <Slider
            label="L"
            value={Lm}
            min={1}
            max={300}
            step={1}
            unit=" mH"
            name="load inductance"
            def="Smoothing inductance; large L keeps the current continuous."
            onChange={setL}
          />
          <Note>
            Delaying the firing lowers the average output voltage (V<sub>o</sub> ∝ cos α) and, for α &gt; 90°,
            would reverse it into inversion if the load could source power. A small L lets the current drop to
            zero between pulses (discontinuous) and the output stops following the cos α law.
          </Note>
        </>
      }
    />
  )
}
