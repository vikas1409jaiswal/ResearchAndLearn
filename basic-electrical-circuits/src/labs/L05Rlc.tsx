import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { comp, engTex } from '@shared/circuit'
import { C, plotBox, text } from '@shared/draw'

export default function L05Rlc() {
  const [R, setR] = useState(20)
  const [L, setL] = useState(10) // mH
  const [Cap, setCap] = useState(10) // µF
  const l = L * 1e-3,
    c = Cap * 1e-6
  const w0 = 1 / Math.sqrt(l * c),
    zeta = (R / 2) * Math.sqrt(c / l)
  const kind = zeta < 0.999 ? 'underdamped' : zeta > 1.001 ? 'overdamped' : 'critically damped'
  const tEnd = Math.min(60 / w0, 12 / (zeta * w0 + 1e-9), 40 / w0)
  const N = 500,
    ts: number[] = [],
    vc: number[] = []
  for (let n = 0; n <= N; n++) {
    const t = (tEnd * n) / N
    let v: number
    if (zeta < 0.999) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta),
        s = zeta * w0
      v = 1 - Math.exp(-s * t) * (Math.cos(wd * t) + (s / wd) * Math.sin(wd * t))
    } else if (zeta > 1.001) {
      const r = w0 * Math.sqrt(zeta * zeta - 1),
        s1 = -zeta * w0 + r,
        s2 = -zeta * w0 - r
      v = 1 - (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1)
    } else v = 1 - (1 + w0 * t) * Math.exp(-w0 * t)
    ts.push(t)
    vc.push(v)
  }
  const OS = zeta < 1 ? 100 * Math.exp((-Math.PI * zeta) / Math.sqrt(1 - zeta * zeta)) : 0
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const y0 = 56,
      bot = 126,
      xl = 40
    comp(g, 'V', xl, bot, xl, y0, 'step', C.orange, -1)
    comp(g, 'R', xl, y0, xl + 110, y0, `R ${R} Ω`, C.text, -1)
    comp(g, 'L', xl + 110, y0, xl + 230, y0, `L ${L} mH`, C.text, -1)
    comp(g, 'C', xl + 230, y0, xl + 230, bot, `C ${Cap} µF`, C.green, 1)
    comp(g, 'wire', xl, bot, xl + 230, bot)
    const pw = Math.min(W * 0.55, W - 330)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 175, w: pw, h: H - 245 },
      [
        { x: ts, y: vc, color: C.blue, label: '' },
        { x: [0, tEnd], y: [1, 1], color: C.axis, dash: [4, 4] },
      ],
      { xlabel: 'time (s)', yr: [0, Math.max(1.05, 1 + OS / 100 + 0.05)] },
    )
    g.strokeStyle = '#3ddc8455'
    g.fillStyle = '#3ddc8418'
    g.fillRect(X(0), Y(1.02), X(tEnd) - X(0), Y(0.98) - Y(1.02))
    // s-plane
    const sx = 70 + pw + 60,
      sw = W - sx - 24,
      cy = 250,
      cxp = sx + sw / 2
    if (sw > 120) {
      text(g, 's-plane (poles)', cxp, 175, C.text, 12, 'center')
      g.strokeStyle = C.axis
      g.beginPath()
      g.moveTo(sx, cy)
      g.lineTo(sx + sw, cy)
      g.moveTo(cxp, 185)
      g.lineTo(cxp, cy + 100)
      g.stroke()
      const sc = (sw / 2 - 10) / (w0 * 1.1),
        pts: [number, number][] =
          zeta < 1
            ? [
                [-zeta * w0, w0 * Math.sqrt(1 - zeta * zeta)],
                [-zeta * w0, -w0 * Math.sqrt(1 - zeta * zeta)],
              ]
            : [
                [-zeta * w0 + w0 * Math.sqrt(zeta * zeta - 1), 0],
                [-zeta * w0 - w0 * Math.sqrt(zeta * zeta - 1), 0],
              ]
      pts.forEach(([re, im]) => {
        g.strokeStyle = C.red
        g.lineWidth = 2
        const px = cxp + re * sc,
          py = cy - im * sc
        g.beginPath()
        g.moveTo(px - 5, py - 5)
        g.lineTo(px + 5, py + 5)
        g.moveTo(px - 5, py + 5)
        g.lineTo(px + 5, py - 5)
        g.stroke()
      })
      g.strokeStyle = '#ffffff33'
      g.beginPath()
      g.arc(cxp, cy, w0 * sc, 0, 7)
      g.stroke()
    }
  }
  return (
    <Lab2D
      title="Second-order RLC step response"
      sub="damping decides the shape"
      draw={draw}
      readout={`\\omega_0=\\dfrac1{\\sqrt{LC}}=${w0.toFixed(0)}\\ \\text{rad/s}\\quad \\zeta=\\dfrac R2\\sqrt{\\dfrac CL}=${zeta.toFixed(2)}\\ (\\text{${kind}})\\quad \\text{overshoot}=${OS.toFixed(1)}\\%\\quad t_s\\approx\\dfrac{4}{\\zeta\\omega_0}=${engTex(4 / (zeta * w0), 's')}`}
      controls={
        <>
          <Slider
            label="R"
            value={R}
            min={1}
            max={200}
            unit=" Ω"
            name="resistance"
            def="Series resistance; it provides the damping. Larger R → larger ζ."
            onChange={setR}
          />
          <Slider
            label="L"
            value={L}
            min={1}
            max={100}
            unit=" mH"
            name="inductance"
            def="Series inductance."
            onChange={setL}
          />
          <Slider
            label="C"
            value={Cap}
            min={1}
            max={100}
            unit=" µF"
            name="capacitance"
            def="Capacitance across which the output voltage is taken."
            onChange={setCap}
          />
          <Note>
            ζ &lt; 1: oscillates (poles complex, rings at ω_d). ζ = 1: fastest without overshoot (a double
            real pole). ζ &gt; 1: sluggish, no overshoot. The green band is ±2 %; the settling time is when
            the curve stays inside it. Poles move on a circle of radius ω₀ as R changes.
          </Note>
        </>
      }
    />
  )
}
