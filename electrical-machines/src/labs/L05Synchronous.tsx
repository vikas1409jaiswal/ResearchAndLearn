import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'

export default function L05Synchronous() {
  const [P, setP] = useState(0.6),
    [Xs, setXs] = useState(1.0),
    [E, setE] = useState(1.2)
  const Emin = P * Xs // below this sin δ would exceed 1: pull-out
  const calc = (e: number) => {
    const sd = (P * Xs) / e
    if (sd > 1) return null
    const d = Math.asin(sd),
      Ea: [number, number] = [e * Math.cos(d), -e * Math.sin(d)] // motor: E lags V
    const dV: [number, number] = [1 - Ea[0], -Ea[1]],
      I: [number, number] = [dV[1] / Xs, -dV[0] / Xs] // I = (V−E)/(jXs)
    return { d, Ea, I, mag: Math.hypot(I[0], I[1]), pf: P / Math.max(1e-9, Math.hypot(I[0], I[1])) }
  }
  const cur = calc(E)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const es: number[] = [],
      is: number[] = []
    for (let e = Math.max(Emin, 0.2); e <= 2.5; e += 0.02) {
      const c = calc(e)
      if (c) {
        es.push(e)
        is.push(c.mag)
      }
    }
    const pw = (w - 150) * 0.58
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 30, w: pw, h: h - 100 },
      [{ x: es, y: is, color: C.orange, label: 'armature current (V-curve)' }],
      {
        xr: [0, 2.5],
        yr: [0, Math.max(...is, 1) * 1.1],
        xlabel: 'excitation emf E (pu) — field current',
        ylabel: '|I| (pu)',
      },
    )
    if (cur) {
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(X(E), Y(cur.mag), 6, 0, 7)
      g.fill()
    }
    const iu = es[is.indexOf(Math.min(...is))]
    g.strokeStyle = C.green
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(iu), Y(0))
    g.lineTo(X(iu), Y(Math.max(...is)))
    g.stroke()
    g.setLineDash([])
    text(g, 'unity pf', X(iu) + 4, Y(Math.max(...is)) + 14, C.green, 11)
    text(g, 'under-excited: lagging', X(0.3), Y(0) - 8, C.axis, 11)
    text(g, 'over-excited: leading', X(1.7), Y(0) - 8, C.axis, 11)
    // phasor diagram
    if (!cur) {
      text(g, 'E too small: motor pulls out of step', 70 + pw + 30, 80, C.red, 13)
      return
    }
    const ox = 70 + pw + 70,
      oy = h * 0.55,
      k = Math.min(70, (w - ox - 20) / 2.6)
    arrow(g, ox, oy, ox + k, oy, C.green, 3)
    text(g, 'V', ox + k + 4, oy + 4, C.green, 13)
    arrow(g, ox, oy, ox + cur.Ea[0] * k, oy - cur.Ea[1] * k, C.red, 3)
    text(g, 'E', ox + cur.Ea[0] * k + 4, oy - cur.Ea[1] * k + 14, C.red, 13)
    arrow(g, ox, oy, ox + cur.I[0] * k, oy - cur.I[1] * k, C.orange, 3)
    text(g, 'I', ox + cur.I[0] * k + 4, oy - cur.I[1] * k - 4, C.orange, 13)
    text(
      g,
      `δ = ${((cur.d * 180) / Math.PI).toFixed(0)}°  pf = ${cur.pf.toFixed(2)}`,
      ox - 10,
      34,
      C.text,
      13,
    )
  }
  const lead = cur ? cur.I[1] > 0 : false
  return (
    <Lab2D
      title="Synchronous motor — V-curve and phasors"
      sub="constant load P, terminal voltage V = 1 pu; vary the field excitation"
      draw={draw}
      readout={
        cur
          ? `E=${E.toFixed(2)}\\ \\delta=${((cur.d * 180) / Math.PI).toFixed(0)}^\\circ\\quad |I|=${cur.mag.toFixed(2)}\\text{ pu}\\quad \\cos\\phi=${cur.pf.toFixed(2)}\\ (${lead ? '\\text{leading}' : '\\text{lagging}'})\\quad P=\\frac{EV}{X_s}\\sin\\delta=${P}`
          : `\\text{pull-out: need } E\\ge PX_s=${Emin.toFixed(2)}`
      }
      controls={
        <>
          <Slider
            label="P"
            value={P}
            min={0.1}
            max={1.2}
            step={0.05}
            unit=" pu"
            name="mechanical load"
            def="Real power drawn by the motor."
            onChange={setP}
          />
          <Slider
            label="X_s"
            value={Xs}
            min={0.5}
            max={2}
            step={0.1}
            unit=" pu"
            name="synchronous reactance"
            def="Armature reaction plus leakage reactance."
            onChange={setXs}
          />
          <Slider
            label="E"
            value={E}
            min={0.2}
            max={2.5}
            step={0.05}
            unit=" pu"
            name="excitation emf"
            def="Generated emf, set by the DC field current."
            onChange={setE}
          />
          <Note>
            At fixed load the motor can run at <i>any</i> power factor: the field current controls it.
            Under-excited it draws lagging current like an induction motor; over-excited it supplies reactive
            power (leading) — a synchronous condenser improves a plant's power factor. The current is smallest
            at unity power factor, giving the V shape.
          </Note>
        </>
      }
    />
  )
}
