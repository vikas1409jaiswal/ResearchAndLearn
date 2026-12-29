import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L01Wall() {
  const [Lb, setLb] = useState(0.2),
    [Li, setLi] = useState(0.05),
    [Ti, setTi] = useState(22),
    [To, setTo] = useState(-5)
  const hi = 8,
    ho = 25
  const layers = [
    { n: 'plaster', L: 0.02, k: 0.8, c: '#6b7da3' },
    { n: 'brick', L: Lb, k: 0.72, c: '#b8603a' },
    { n: 'insulation', L: Li, k: 0.04, c: '#d8c35a' },
    { n: 'cladding', L: 0.01, k: 0.5, c: '#5b8cff' },
  ]
  const R = [1 / hi, ...layers.map((l) => l.L / l.k), 1 / ho],
    Rt = R.reduce((a, b) => a + b, 0)
  const q = (Ti - To) / Rt
  const Ltot = layers.reduce((a, l) => a + l.L, 0)
  const xs = [0],
    Ts = [Ti - q * R[0]]
  layers.forEach((l, i) => {
    xs.push(xs[i] + l.L)
    Ts.push(Ts[i] - q * R[i + 1])
  })
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const b = { x: 70, y: 40, w: w - 110, h: h - 150 }
    let acc = 0
    layers.forEach((l) => {
      g.fillStyle = l.c + '55'
      g.fillRect(b.x + (acc / Ltot) * b.w, b.y, (l.L / Ltot) * b.w, b.h)
      text(g, l.n, b.x + ((acc + l.L / 2) / Ltot) * b.w, b.y + b.h + 28, l.c, 11, 'center')
      acc += l.L
    })
    plotBox(g, b, [{ x: xs, y: Ts, color: C.orange, label: 'temperature (°C)' }], {
      xr: [0, Ltot],
      yr: [Math.min(To, Ti) - 2, Math.max(To, Ti) + 2],
      xlabel: 'distance through wall (m) — layers shaded',
      ylabel: 'T (°C)',
    })
    // resistance bar
    const by = h - 56
    let rx = b.x
    const cols = [C.cyan, ...layers.map((l) => l.c), C.cyan]
    R.forEach((r, i) => {
      const wd = (r / Rt) * b.w
      g.fillStyle = cols[i]
      g.fillRect(rx, by, wd, 16)
      rx += wd
    })
    text(
      g,
      'thermal resistance share (cyan = air films; wide = where the temperature drops)',
      b.x,
      by + 32,
      C.axis,
      11,
    )
  }
  return (
    <Lab2D
      title="Composite wall — thermal resistances in series"
      sub="steady 1-D conduction with convection on both faces"
      draw={draw}
      readout={`R_{tot}=\\sum R=${Rt.toFixed(2)}\\ \\text{m}^2\\text{K/W}\\quad q''=\\frac{T_i-T_o}{R_{tot}}=${q.toFixed(1)}\\ \\text{W/m}^2\\quad U=${(1 / Rt).toFixed(2)}\\ \\text{W/m}^2\\text{K}`}
      controls={
        <>
          <Slider
            label="L_{ins}"
            value={Li}
            min={0}
            max={0.15}
            step={0.01}
            unit=" m"
            name="insulation thickness"
            def="Thickness of the low-conductivity layer. Most of the temperature drop happens here."
            onChange={setLi}
          />
          <Slider
            label="L_{brick}"
            value={Lb}
            min={0.1}
            max={0.4}
            step={0.01}
            unit=" m"
            name="brick thickness"
            def="Thickness of the load-bearing brick layer."
            onChange={setLb}
          />
          <Slider
            label="T_i"
            value={Ti}
            min={10}
            max={30}
            step={1}
            unit=" °C"
            name="inside air temperature"
            def="Room-side air temperature."
            onChange={setTi}
          />
          <Slider
            label="T_o"
            value={To}
            min={-20}
            max={15}
            step={1}
            unit=" °C"
            name="outside air temperature"
            def="Ambient temperature outdoors."
            onChange={setTo}
          />
          <Note>
            Like resistors in series, the heat flux q″ is the same through every layer and the temperature
            drop across each layer is q″·R. Set the insulation to 0 and watch U jump — 5 cm of insulation cuts
            the heat loss several-fold because it is a few cm of high R.
          </Note>
        </>
      }
    />
  )
}
