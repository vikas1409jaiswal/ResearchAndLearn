import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Fl = 'counter' | 'parallel'
const eff = (f: Fl, N: number, Cr: number) => {
  if (f === 'parallel') return (1 - Math.exp(-N * (1 + Cr))) / (1 + Cr)
  return Math.abs(1 - Cr) < 1e-6
    ? N / (1 + N)
    : (1 - Math.exp(-N * (1 - Cr))) / (1 - Cr * Math.exp(-N * (1 - Cr)))
}
export default function L04Exchanger() {
  const [fl, setFl] = useState<Fl>('counter'),
    [N, setN] = useState(2),
    [Cr, setCr] = useState(0.5)
  const Thi = 100,
    Tci = 20,
    dT0 = Thi - Tci
  const prof = (f: Fl) => {
    const xs: number[] = [],
      Th: number[] = [],
      Tc: number[] = []
    const a = f === 'counter' ? N * (1 - Cr) : N * (1 + Cr)
    const gx = (x: number) => (Math.abs(a) < 1e-6 ? N * x : (N * (1 - Math.exp(-a * x))) / a)
    let D0: number
    if (f === 'parallel') D0 = dT0
    else D0 = dT0 / (gx(1) + Math.exp(-a))
    for (let i = 0; i <= 100; i++) {
      const x = i / 100,
        th = Thi - D0 * gx(x),
        d = D0 * Math.exp(-a * x)
      xs.push(x)
      Th.push(th)
      Tc.push(th - d)
    }
    return { xs, Th, Tc }
  }
  const p = prof(fl),
    e = eff(fl, N, Cr)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const half = (w - 150) / 2
    plotBox(
      g,
      { x: 60, y: 30, w: half, h: h - 100 },
      [
        { x: p.xs, y: p.Th, color: C.red, label: 'hot' },
        { x: p.xs, y: p.Tc, color: C.blue, label: 'cold' },
      ],
      { xr: [0, 1], yr: [0, 110], xlabel: 'position along exchanger (0 = hot inlet)', ylabel: 'T (°C)' },
    )
    const ns: number[] = [],
      ec: number[] = [],
      ep: number[] = []
    for (let i = 0; i <= 60; i++) {
      const n = (5 * i) / 60
      ns.push(n)
      ec.push(eff('counter', n, Cr))
      ep.push(eff('parallel', n, Cr))
    }
    const { X, Y } = plotBox(
      g,
      { x: 100 + half, y: 30, w: half, h: h - 100 },
      [
        { x: ns, y: ec, color: C.green, label: 'counter-flow' },
        { x: ns, y: ep, color: C.orange, label: 'parallel-flow' },
      ],
      { xr: [0, 5], yr: [0, 1], xlabel: 'NTU = UA / C_min', ylabel: 'effectiveness ε' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(N), Y(e), 6, 0, 7)
    g.fill()
  }
  const Cmin = 1,
    q = e * Cmin * dT0
  return (
    <Lab2D
      title="Heat exchanger — parallel vs counter flow (ε–NTU)"
      sub="hot inlet 100 °C, cold inlet 20 °C; C_min is the hot stream"
      draw={draw}
      readout={`NTU=${N.toFixed(2)}\\quad C_r=${Cr.toFixed(2)}\\quad \\varepsilon=\\frac{q}{q_{max}}=${e.toFixed(3)}\\quad T_{h,out}=${p.Th[100].toFixed(1)}^\\circ\\text{C}\\quad T_{c,out}=${(fl === 'counter' ? p.Tc[0] : p.Tc[100]).toFixed(1)}^\\circ\\text{C}\\quad q/C_{min}=${q.toFixed(1)}\\text{ K}`}
      controls={
        <>
          <Choice
            label="Flow arrangement"
            value={fl}
            options={[
              ['counter', 'Counter-flow'],
              ['parallel', 'Parallel-flow'],
            ]}
            onChange={setFl}
          />
          <Slider
            label="NTU"
            value={N}
            min={0.1}
            max={5}
            step={0.1}
            unit=""
            name="number of transfer units"
            def="UA divided by the smaller heat-capacity rate: how big the exchanger is relative to the flow."
            onChange={setN}
          />
          <Slider
            label="C_r"
            value={Cr}
            min={0}
            max={1}
            step={0.05}
            unit=""
            name="heat-capacity ratio"
            def="C_min / C_max. Cr = 0 is a boiling or condensing stream."
            onChange={setCr}
          />
          <Note>
            In parallel flow the outlet temperatures can never cross, so ε ≤ 1/(1+C_r). Counter flow keeps a
            more even temperature difference and can reach ε→1 for large NTU — that is why it is preferred.
          </Note>
        </>
      }
    />
  )
}
