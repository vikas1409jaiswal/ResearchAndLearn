import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L05Pressure() {
  const [p, setP] = useState(10),
    [ri, setRi] = useState(100),
    [t, setT] = useState(20)
  const ro = ri + t,
    d = 2 * ri
  const thinH = (p * d) / (2 * t),
    thinL = (p * d) / (4 * t),
    sphere = (p * d) / (4 * t)
  const A = (p * ri * ri) / (ro * ro - ri * ri),
    B = (p * ri * ri * ro * ro) / (ro * ro - ri * ri)
  const rs: number[] = [],
    sth: number[] = [],
    sr: number[] = []
  for (let i = 0; i <= 60; i++) {
    const r = ri + (t * i) / 60
    rs.push(r)
    sth.push(A + B / (r * r))
    sr.push(A - B / (r * r))
  }
  const lameMax = sth[0],
    err = ((thinH - lameMax) / lameMax) * 100
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 40, w: (w - 150) * 0.62, h: h - 120 },
      [
        { x: rs, y: sth, color: C.orange, label: 'hoop σθ (Lamé)' },
        { x: rs, y: sr, color: C.cyan, label: 'radial σr (Lamé)' },
        { x: [ri, ro], y: [thinH, thinH], color: C.red, dash: [5, 4], label: '' },
      ],
      {
        xr: [ri, ro],
        yr: [-p * 1.2, Math.max(sth[0], thinH) * 1.15],
        xlabel: 'radius r (mm)',
        ylabel: 'stress (MPa)',
      },
    )
    void X
    void Y
    text(g, 'dashed red: thin-wall estimate pd/2t', 80, 34, C.red, 12)
    // cross-section sketch
    const cx = 70 + (w - 150) * 0.62 + 90,
      cy = h / 2 - 10,
      R = Math.min(70, w - cx - 30),
      k = R / ro
    g.fillStyle = C.blue + '55'
    g.beginPath()
    g.arc(cx, cy, ro * k, 0, 7)
    g.fill()
    g.fillStyle = '#0b1220'
    g.beginPath()
    g.arc(cx, cy, ri * k, 0, 7)
    g.fill()
    g.strokeStyle = C.orange
    g.lineWidth = 2
    g.beginPath()
    g.arc(cx, cy, ro * k, 0, 7)
    g.stroke()
    g.beginPath()
    g.arc(cx, cy, ri * k, 0, 7)
    g.stroke()
    text(g, `t/r_i = ${(t / ri).toFixed(2)}`, cx, cy + ro * k + 22, C.text, 12, 'center')
    text(
      g,
      t / ri < 0.1 ? 'thin-wall OK (t/r < 0.1)' : 'thick: use Lamé',
      cx,
      cy + ro * k + 40,
      t / ri < 0.1 ? C.green : C.orange,
      12,
      'center',
    )
  }
  return (
    <Lab2D
      title="Pressure vessels — thin-wall formulas vs Lamé"
      sub="internal pressure p in a cylinder; stress through the wall"
      draw={draw}
      readout={`\\sigma_h=\\frac{pd}{2t}=${thinH.toFixed(1)}\\ \\sigma_L=\\frac{pd}{4t}=${thinL.toFixed(1)}\\ \\sigma_{sphere}=${sphere.toFixed(1)}\\text{ MPa}\\quad \\sigma_{\\theta,max}^{Lam\\acute e}=p\\frac{r_o^2+r_i^2}{r_o^2-r_i^2}=${lameMax.toFixed(1)}\\text{ MPa}\\quad \\text{thin-wall error }${err.toFixed(0)}\\%`}
      controls={
        <>
          <Slider
            label="p"
            value={p}
            min={1}
            max={50}
            step={1}
            unit=" MPa"
            name="internal pressure"
            def="Gauge pressure inside the vessel."
            onChange={setP}
          />
          <Slider
            label="r_i"
            value={ri}
            min={50}
            max={400}
            step={10}
            unit=" mm"
            name="inner radius"
            def="Inside radius of the cylinder."
            onChange={setRi}
          />
          <Slider
            label="t"
            value={t}
            min={2}
            max={120}
            step={1}
            unit=" mm"
            name="wall thickness"
            def="Wall thickness."
            onChange={setT}
          />
          <Note>
            Hoop stress is twice the longitudinal stress, so a cylinder splits along its length first. For
            thin walls the stress is uniform and pd/2t works; as t/r grows the inner wall carries more than
            the average (Lamé) — the thin formula under-predicts the peak by more than 10 % beyond t/r ≈ 0.1.
          </Note>
        </>
      }
    />
  )
}
