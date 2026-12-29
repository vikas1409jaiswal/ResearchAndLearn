import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

const sig = 5.67e-8
export default function L06Radiation() {
  const [e1, setE1] = useState(0.8),
    [e2, setE2] = useState(0.8),
    [es, setEs] = useState(0.05),
    [n, setN] = useState(2),
    [T1, setT1] = useState(600),
    [T2, setT2] = useState(300)
  const R0 = 1 / e1 + 1 / e2 - 1,
    Rs = 2 / es - 1
  const q = (n: number) => (sig * (T1 ** 4 - T2 ** 4)) / (R0 + n * Rs)
  const q0 = q(0),
    qn = q(n)
  // shield temperatures: T⁴ falls linearly with accumulated resistance
  const temps: number[] = []
  for (let k = 1; k <= n; k++) {
    const Rk = 1 / e1 + 1 / es - 1 + (k - 1) * (2 / es - 1)
    temps.push(Math.pow(T1 ** 4 - (qn * Rk) / sig, 0.25))
  }
  const draw = (g: CanvasRenderingContext2D, w: number) => {
    const x0 = 80,
      pw = w - 160,
      y0 = 40,
      ph = 130,
      N = n + 2,
      gap = pw / (N - 1)
    const plates = [
      { T: T1, c: C.red, lab: `T₁=${T1} K` },
      ...temps.map((t, i) => ({ T: t, c: C.orange, lab: `shield ${i + 1}: ${t.toFixed(0)} K` })),
      { T: T2, c: C.blue, lab: `T₂=${T2} K` },
    ]
    plates.forEach((p, i) => {
      const x = x0 + i * gap
      g.fillStyle = p.c + 'bb'
      g.fillRect(x - 6, y0, 12, ph)
      text(g, p.lab, x, y0 + ph + 20, p.c, 12, 'center')
    })
    for (let i = 0; i < N - 1; i++)
      for (let k = 0; k < 4; k++) {
        const x1 = x0 + i * gap + 10,
          x2 = x0 + (i + 1) * gap - 10,
          y = y0 + 20 + k * 30
        g.strokeStyle = C.yellow + '99'
        g.lineWidth = 1.5
        g.beginPath()
        g.moveTo(x1, y)
        g.lineTo(x2, y)
        g.stroke()
        g.fillStyle = C.yellow + '99'
        g.beginPath()
        g.moveTo(x2, y)
        g.lineTo(x2 - 6, y - 3)
        g.lineTo(x2 - 6, y + 3)
        g.fill()
      }
    // bar chart of q vs number of shields
    const by = 250,
      bw = pw / 7
    text(g, 'net radiant flux q (W/m²) vs number of shields', x0, by - 14, C.axis, 12)
    for (let k = 0; k <= 5; k++) {
      const qq = q(k),
        bh = (qq / q0) * 110
      g.fillStyle = k === n ? C.green : '#3a4a6b'
      g.fillRect(x0 + k * bw, by + 120 - bh, bw - 8, bh)
      text(g, `${k}`, x0 + k * bw + bw / 2 - 4, by + 136, C.axis, 11, 'center')
      text(g, qq.toFixed(0), x0 + k * bw + bw / 2 - 4, by + 114 - bh, '#fff', 11, 'center')
    }
  }
  return (
    <Lab2D
      title="Radiation between parallel plates — shields"
      sub="grey-diffuse infinite parallel plates; radiation shields cut the net heat flux"
      draw={draw}
      readout={`q=\\frac{\\sigma(T_1^4-T_2^4)}{\\frac1{\\varepsilon_1}+\\frac1{\\varepsilon_2}-1+n\\left(\\frac{2}{\\varepsilon_s}-1\\right)}=${qn.toFixed(0)}\\text{ W/m}^2\\quad (\\text{no shield: }${q0.toFixed(0)})\\quad \\text{reduction }${((1 - qn / q0) * 100).toFixed(0)}\\%`}
      controls={
        <>
          <Slider
            label="ε₁"
            value={e1}
            min={0.1}
            max={1}
            step={0.05}
            unit=""
            name="emissivity of hot plate"
            def="Emissivity of the hot surface (1 = black body)."
            onChange={setE1}
          />
          <Slider
            label="ε₂"
            value={e2}
            min={0.1}
            max={1}
            step={0.05}
            unit=""
            name="emissivity of cold plate"
            def="Emissivity of the cold surface."
            onChange={setE2}
          />
          <Slider
            label="ε_{s}"
            value={es}
            min={0.02}
            max={0.8}
            step={0.01}
            unit=""
            name="shield emissivity"
            def="Emissivity of the (both sides of the) shield; polished foil is about 0.05."
            onChange={setEs}
          />
          <Slider
            label="n"
            value={n}
            min={0}
            max={5}
            step={1}
            unit=" shields"
            name="number of shields"
            def="Thin shields placed between the plates."
            onChange={setN}
          />
          <Slider
            label="T₁"
            value={T1}
            min={400}
            max={1000}
            step={25}
            unit=" K"
            name="hot plate temperature"
            def="Absolute temperature of the hot plate."
            onChange={setT1}
          />
          <Slider
            label="T₂"
            value={T2}
            min={100}
            max={399}
            step={10}
            unit=" K"
            name="cold plate temperature"
            def="Absolute temperature of the cold plate."
            onChange={setT2}
          />
          <Note>
            Each low-emissivity shield adds two large surface resistances (2/ε_s − 1) in series, so even a few
            sheets of foil cut radiation by 90 % or more — the principle behind thermos flasks and spacecraft
            multilayer insulation. Radiation depends on T⁴: doubling the hot temperature raises the flux
            sixteen-fold.
          </Note>
        </>
      }
    />
  )
}
