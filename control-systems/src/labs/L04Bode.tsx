import { useMemo, useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { cabs, carg, cdiv, cmul, type Cx } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'

/** L(s) = K e^{-sT} / (s^n (τ1 s + 1)(τ2 s + 1)), n ∈ {0,1} */
function L(w: number, K: number, t1: number, t2: number, T: number, n: number): Cx {
  let d: Cx = [1, 0]
  if (n) d = cmul(d, [0, w])
  d = cmul(d, [1, w * t1])
  d = cmul(d, [1, w * t2])
  const lag: Cx = [Math.cos(w * T), -Math.sin(w * T)]
  return cmul(cdiv([K, 0], d), lag)
}
export default function L04Bode() {
  const [K, setK] = useState(5),
    [t1, setT1] = useState(1),
    [t2, setT2] = useState(0.1),
    [T, setT] = useState(0),
    [integ, setInteg] = useState(true)
  const n = integ ? 1 : 0
  const data = useMemo(() => {
    const ws: number[] = [],
      mag: number[] = [],
      ph: number[] = [],
      re: number[] = [],
      im: number[] = []
    let prev = 0
    for (let i = 0; i <= 400; i++) {
      const w = 10 ** (-2 + (i / 400) * 4),
        c = L(w, K, t1, t2, T, n)
      let a = (carg(c) * 180) / Math.PI
      while (a - prev > 180) a -= 360
      while (a - prev < -180) a += 360
      if (i === 0 && a > 0) a -= 360
      prev = a
      ws.push(w)
      mag.push(20 * Math.log10(cabs(c)))
      ph.push(a)
      re.push(c[0])
      im.push(c[1])
    }
    let wgc = NaN,
      pm = NaN,
      wpc = NaN,
      gm = NaN
    for (let i = 1; i < ws.length; i++) {
      if (Number.isNaN(wgc) && mag[i - 1] > 0 && mag[i] <= 0) {
        wgc = ws[i]
        pm = 180 + ph[i]
      }
      if (Number.isNaN(wpc) && ph[i - 1] > -180 && ph[i] <= -180) {
        wpc = ws[i]
        gm = -mag[i]
      }
    }
    return { ws, mag, ph, re, im, wgc, pm, wpc, gm }
  }, [K, t1, t2, T, n])
  const stable = (Number.isNaN(data.pm) || data.pm > 0) && (Number.isNaN(data.gm) || data.gm > 0)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const pw = W * 0.5,
      hh = (H - 90) / 2
    const m = plotBox(
      g,
      { x: 60, y: 20, w: pw, h: hh },
      [
        { x: data.ws, y: data.mag, color: C.blue, label: '|L| dB' },
        { x: [0.01, 100], y: [0, 0], color: C.axis, dash: [4, 4] },
      ],
      { logx: true, xr: [0.01, 100], yr: [-80, 60] },
    )
    const p = plotBox(
      g,
      { x: 60, y: 20 + hh + 36, w: pw, h: hh },
      [
        { x: data.ws, y: data.ph, color: C.orange, label: '∠L (°)' },
        { x: [0.01, 100], y: [-180, -180], color: C.axis, dash: [4, 4] },
      ],
      { logx: true, xr: [0.01, 100], yr: [-360, 0], xlabel: 'ω (rad/s)' },
    )
    if (!Number.isNaN(data.wgc)) {
      g.strokeStyle = C.green
      g.beginPath()
      g.moveTo(m.X(data.wgc), m.Y(0))
      g.lineTo(m.X(data.wgc), p.Y(-180 + data.pm))
      g.stroke()
      text(g, `PM ${data.pm.toFixed(0)}°`, m.X(data.wgc) + 5, p.Y(-180 + data.pm) - 6, C.green, 12)
    }
    if (!Number.isNaN(data.wpc)) {
      g.strokeStyle = C.red
      g.beginPath()
      g.moveTo(p.X(data.wpc), p.Y(-180))
      g.lineTo(m.X(data.wpc), m.Y(-data.gm))
      g.stroke()
      text(g, `GM ${data.gm.toFixed(1)} dB`, m.X(data.wpc) + 5, m.Y(-data.gm) + 14, C.red, 12)
    }
    // Nyquist
    const cx = 60 + pw + 30 + (W - pw - 90) / 2,
      cy = H / 2 - 10,
      sc = Math.min((W - pw - 110) / 2.4, (H - 90) / 3.4)
    text(g, 'Nyquist plot', cx, 22, C.text, 12, 'center')
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(cx - 1.4 * sc * 1.3, cy)
    g.lineTo(cx + 1.4 * sc * 1.3, cy)
    g.moveTo(cx, cy - 1.5 * sc * 1.3)
    g.lineTo(cx, cy + 1.5 * sc * 1.3)
    g.stroke()
    g.strokeStyle = '#ffffff33'
    g.beginPath()
    g.arc(cx, cy, sc, 0, 7)
    g.stroke()
    g.fillStyle = C.red
    g.beginPath()
    g.arc(cx - sc, cy, 5, 0, 7)
    g.fill()
    text(g, '−1', cx - sc - 8, cy + 16, C.red, 12)
    g.strokeStyle = C.blue
    g.lineWidth = 2
    g.beginPath()
    let started = false
    data.re.forEach((r, i) => {
      const x = cx + Math.max(-1.9, Math.min(1.9, r)) * sc,
        y = cy + Math.max(-1.9, Math.min(1.9, data.im[i])) * sc * -1 * -1
      if (!started) {
        g.moveTo(x, y)
        started = true
      } else g.lineTo(x, y)
    })
    g.stroke()
    text(
      g,
      stable ? 'closed loop: stable' : 'closed loop: UNSTABLE',
      cx,
      H - 24,
      stable ? C.green : C.red,
      14,
      'center',
    )
  }
  return (
    <Lab2D
      title="Frequency response — Bode, margins and Nyquist"
      sub="L(s) = K·e^(−sT) / (s·(τ₁s+1)(τ₂s+1))"
      draw={draw}
      readout={`\\omega_{gc}=${Number.isNaN(data.wgc) ? '-' : data.wgc.toFixed(2)}\\ \\text{rad/s}\\quad PM=${Number.isNaN(data.pm) ? '\\infty' : data.pm.toFixed(1)}^\\circ\\quad GM=${Number.isNaN(data.gm) ? '\\infty' : data.gm.toFixed(1)}\\ \\text{dB}\\quad \\zeta\\approx\\dfrac{PM}{100}=${Number.isNaN(data.pm) ? '-' : (data.pm / 100).toFixed(2)}`}
      controls={
        <>
          <Slider
            label="K"
            value={K}
            min={0.1}
            max={100}
            step={0.1}
            unit=""
            name="loop gain"
            def="DC gain; raising K lifts the magnitude curve and moves the gain crossover to the right."
            onChange={setK}
          />
          <Slider
            label="\tau_1"
            value={t1}
            min={0.05}
            max={5}
            step={0.05}
            unit=" s"
            name="time constant 1"
            def="First lag: a corner at 1/τ₁ where the slope steepens by −20 dB/dec and phase drops 90°."
            onChange={setT1}
          />
          <Slider
            label="\tau_2"
            value={t2}
            min={0.01}
            max={2}
            step={0.01}
            unit=" s"
            name="time constant 2"
            def="Second lag with corner at 1/τ₂."
            onChange={setT2}
          />
          <Slider
            label="T"
            value={T}
            min={0}
            max={1}
            step={0.02}
            unit=" s"
            name="dead time"
            def="Transport delay: no magnitude change but a phase lag of ωT that grows without bound."
            onChange={setT}
          />
          <Btn on={integ} onClick={() => setInteg(!integ)}>
            Integrator 1/s {integ ? 'ON' : 'OFF'}
          </Btn>
          <Note>
            Stable closed loop ⇔ Nyquist curve does not encircle −1 ⇔ (for this kind of loop) positive gain
            and phase margins. Increase K or the dead time until the blue curve swings around the red −1 point
            and the margins turn negative.
          </Note>
        </>
      }
    />
  )
}
