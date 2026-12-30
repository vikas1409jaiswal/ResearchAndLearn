import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { SEC_OPTS, makeSection, type SecType } from '../lib/section'
import { fmt, useVals } from '@shared/vals'

export default function L10BeamShear() {
  const [type, setType] = useState<SecType>('ibeam')
  const [v, set] = useVals({ b: 100, h: 200, tf: 14, tw: 8, V: 50 })
  const S = makeSection(type, v.b, v.h, v.tf, v.tw)
  const V = v.V * 1000
  const tau = (y: number) => {
    const w = S.w(y)
    return w > 0 ? (V * S.Q(y)) / (S.I * w) : 0
  }
  const ys = S.ys.filter((_, i) => i % 6 === 0 && Math.abs(S.ys[i]) < S.c - 0.01),
    ts = ys.map(tau)
  const tmax = Math.max(...ts),
    tavg = V / S.A
  // shear carried by the web region (|y| ≤ c − tf) for the I-beam
  let webV = 0
  if (type === 'ibeam') {
    const n = 300,
      hw = S.c - v.tf,
      d = (2 * hw) / n
    for (let i = 0; i < n; i++) {
      const y = -hw + (i + 0.5) * d
      webV += tau(y) * S.w(y) * d
    }
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = 110,
      cy = H / 2,
      sc = Math.min((H - 80) / S.H, 200 / Math.max(S.H * 0.5, 1))
    g.fillStyle = '#2b3a5c'
    for (let i = 0; i < S.ys.length - 1; i += 4) {
      const y = S.ys[i],
        ww = S.w(y) * sc
      g.fillRect(cx - ww / 2, cy - y * sc, ww, 4 * (S.H / 800) * sc + 0.6)
    }
    plotBox(
      g,
      { x: 260, y: 24, w: W - 300, h: H - 80 },
      [{ x: ts, y: ys, color: C.green, label: 'τ = V Q / (I b)' }],
      { xlabel: 'shear stress τ [MPa]', ylabel: 'y [mm]', xr: [0, tmax * 1.2], yr: [-S.c, S.c] },
    )
    text(g, `τ_max / τ_avg = ${(tmax / tavg).toFixed(2)}`, W - 200, 44, C.text, 12)
  }
  return (
    <Lab2D
      title="Shear stress in beams"
      sub="τ = VQ/Ib: parabolic in a rectangle, carried by the web in an I-beam"
      draw={draw}
      readout={`\\tau_{max}=${fmt(tmax, 1)}\\ \\text{MPa}\\quad \\tau_{avg}=V/A=${fmt(tavg, 1)}\\ \\text{MPa}\\quad \\tau_{max}/\\tau_{avg}=${fmt(tmax / tavg, 2)}${type === 'ibeam' ? `\\quad \\text{web carries }${fmt((webV / V) * 100, 0)}\\%\\ \\text{of }V` : ''}`}
      controls={
        <>
          <Choice label="Cross-section" value={type} onChange={setType} options={SEC_OPTS} />
          <Slider
            label="b"
            name="width / diameter / flange"
            def="Width (rectangle), diameter (circle) or flange width (I-beam)."
            value={v.b}
            min={30}
            max={200}
            step={5}
            unit=" mm"
            onChange={(x) => set('b', x)}
          />
          <Slider
            label="h"
            name="depth"
            def="Overall depth (ignored for the circle)."
            value={v.h}
            min={60}
            max={300}
            step={5}
            unit=" mm"
            onChange={(x) => set('h', x)}
          />
          <Slider
            label="t_f"
            name="flange thickness"
            def="I-beam flange thickness."
            value={v.tf}
            min={5}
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
            min={4}
            max={25}
            step={1}
            unit=" mm"
            onChange={(x) => set('tw', x)}
          />
          <Slider
            label="V"
            name="shear force"
            def="Vertical shear force at the section."
            value={v.V}
            min={5}
            max={200}
            step={5}
            unit=" kN"
            onChange={(x) => set('V', x)}
          />
          <Note>
            Horizontal shear flow keeps the layers of a beam from sliding: τ = VQ/(Ib), where Q is the first
            moment of the area beyond the level y. Shear is zero at the top and bottom surfaces and maximum at
            the neutral axis: 1.5 τ_avg for a rectangle, 1.33 for a circle. In an I-beam the flanges carry the
            bending and the web carries about 95 % of the shear, and τ jumps where the width changes from
            flange to web.
          </Note>
        </>
      }
    />
  )
}
