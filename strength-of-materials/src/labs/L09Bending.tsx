import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { SEC_OPTS, makeSection, type SecType } from '../lib/section'
import { fmt, useVals } from '@shared/vals'

export default function L09Bending() {
  const [type, setType] = useState<SecType>('rect')
  const [v, set] = useVals({ b: 60, h: 120, tf: 15, tw: 10, M: 20, sy: 250 })
  const S = makeSection(type, v.b, v.h, v.tf, v.tw)
  const My = (v.sy * S.I) / S.c / 1e6,
    Mp = (v.sy * S.Zp) / 1e6,
    M = v.M // kN·m
  const el = M <= My
  let yc = S.c
  if (!el) {
    // elastic core half-depth yc such that M(yc) = M
    const Mof = (y: number) => {
      let s = 0
      const n = 400,
        d = S.c / n
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * d
        s += 2 * (t < y ? (v.sy * t * t) / y : v.sy * t) * S.w(t) * d
      }
      return s / 1e6
    }
    let lo = 0.001,
      hi = S.c
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2
      if (Mof(m) > M) lo = m
      else hi = m
    }
    yc = (lo + hi) / 2
  }
  const smax = el ? (M * 1e6 * S.c) / S.I : v.sy
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = 110,
      cy = H / 2,
      sc = Math.min((H - 80) / S.H, 200 / Math.max(v.b, S.H * 0.6))
    g.fillStyle = '#2b3a5c'
    for (let i = 0; i < S.ys.length - 1; i += 4) {
      const y = S.ys[i],
        ww = S.w(y) * sc
      g.fillRect(cx - ww / 2, cy - y * sc, ww, 4 * (S.H / 800) * sc + 0.6)
    }
    g.strokeStyle = C.axis
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(cx - 80, cy)
    g.lineTo(cx + 80, cy)
    g.stroke()
    g.setLineDash([])
    text(g, 'neutral axis', cx - 40, cy - 6, C.axis, 11)
    const ys = S.ys.filter((_, i) => i % 8 === 0),
      sig = (y: number) =>
        el ? (M * 1e6 * y) / S.I : Math.abs(y) < yc ? (v.sy * y) / yc : v.sy * Math.sign(y)
    plotBox(
      g,
      { x: 260, y: 24, w: W - 300, h: H - 80 },
      [{ x: ys.map(sig), y: ys, color: C.orange, label: el ? 'σ = My/I' : 'elastic–plastic' }],
      { xlabel: 'bending stress σ [MPa]', ylabel: 'y [mm]', xr: [-v.sy * 1.1, v.sy * 1.1], yr: [-S.c, S.c] },
    )
  }
  return (
    <Lab2D
      title="Bending stress and section properties"
      sub="flexure formula, section modulus, yield and plastic moment"
      draw={draw}
      readout={`I=${fmt(S.I / 1e6, 2)}\\times10^{6}\\ \\text{mm}^4\\quad S=I/c=${fmt(S.S / 1e3, 1)}\\times10^{3}\\ \\text{mm}^3\\quad \\sigma_{max}=${fmt(smax, 0)}\\ \\text{MPa}\\quad M_y=${fmt(My, 1)},\\ M_p=${fmt(Mp, 1)}\\ \\text{kN·m}\\quad \\text{shape factor }M_p/M_y=${fmt(Mp / My, 2)}${el ? '' : `\\quad \\text{elastic core }\\pm${fmt(yc, 0)}\\ \\text{mm}`}`}
      controls={
        <>
          <Choice label="Cross-section" value={type} onChange={setType} options={SEC_OPTS} />
          <Slider
            label="b"
            name="width / diameter / flange"
            def="Width (rectangle), diameter (circle) or flange width (I-beam)."
            value={v.b}
            min={20}
            max={150}
            step={5}
            unit=" mm"
            onChange={(x) => set('b', x)}
          />
          <Slider
            label="h"
            name="depth"
            def="Overall depth (ignored for the circle)."
            value={v.h}
            min={40}
            max={250}
            step={5}
            unit=" mm"
            onChange={(x) => set('h', x)}
          />
          <Slider
            label="t_f"
            name="flange thickness"
            def="I-beam flange thickness."
            value={v.tf}
            min={4}
            max={30}
            step={1}
            unit=" mm"
            onChange={(x) => set('tf', x)}
          />
          <Slider
            label="t_w"
            name="web thickness"
            def="I-beam web thickness."
            value={v.tw}
            min={3}
            max={25}
            step={1}
            unit=" mm"
            onChange={(x) => set('tw', x)}
          />
          <Slider
            label="M"
            name="bending moment"
            def="Applied moment (kN·m). Beyond M_y the outer fibres yield; at M_p the whole section is plastic."
            value={v.M}
            min={1}
            max={Math.max(40, Math.ceil(Mp * 1.05))}
            step={1}
            unit=" kN·m"
            onChange={(x) => set('M', Math.min(x, Mp * 0.999))}
          />
          <Slider
            label="\sigma_y"
            name="yield strength"
            def="Yield stress of the material."
            value={v.sy}
            min={150}
            max={450}
            step={10}
            unit=" MPa"
            onChange={(x) => set('sy', x)}
          />
          <Note>
            Plane sections stay plane, so strain (hence stress, while elastic) varies linearly from the
            neutral axis: σ = My/I. Material far from the axis carries the load — compare the I-beam and the
            rectangle of the same weight. Past M_y the yielded zone grows inward; the limit is the plastic
            moment M_p = σ_y∫|y|dA. The ratio M_p/M_y is 1.5 for a rectangle, about 1.7 for a circle and
            1.1–1.2 for I-beams.
          </Note>
        </>
      }
    />
  )
}
