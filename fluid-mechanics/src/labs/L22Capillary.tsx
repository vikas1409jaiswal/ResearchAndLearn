import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

const FL: Record<string, { s: number; th: number; rho: number; name: string }> = {
  water: { s: 0.073, th: 0, rho: 1000, name: 'water' },
  hg: { s: 0.48, th: 140, rho: 13600, name: 'mercury' },
  alc: { s: 0.022, th: 0, rho: 800, name: 'ethanol' },
}
export default function L22Capillary() {
  const [v, set] = useVals({ d: 2, f: 'water', R: 1 })
  const f = FL[v.f],
    g0 = 9.81,
    hOf = (dmm: number) => (4 * f.s * Math.cos((f.th * Math.PI) / 180)) / (f.rho * g0 * (dmm / 1000))
  const h = hOf(v.d),
    dr = Array.from({ length: 80 }, (_, i) => 0.1 + (i / 79) * 9.9)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 50,
      base = H - 50,
      scy = Math.min((H - 120) / 40, 6),
      tubeW = 10 + v.d * 5,
      cx = x0 + 90
    g.fillStyle = 'rgba(40,110,200,.45)'
    g.fillRect(x0, base, 200, 30)
    const hp = Math.max(-40, Math.min(40, h * 1000)) // mm
    g.strokeStyle = C.axis
    g.lineWidth = 3
    g.strokeRect(cx - tubeW / 2, base - 130, tubeW, 160)
    g.fillStyle = 'rgba(40,110,200,.75)'
    g.fillRect(cx - tubeW / 2 + 1.5, base - hp * scy, tubeW - 3, hp * scy + 30)
    g.strokeStyle = C.yellow
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(x0, base)
    g.lineTo(x0 + 230, base)
    g.stroke()
    g.setLineDash([])
    text(
      g,
      `${h > 0 ? 'rise' : 'depression'} h = ${(h * 1000).toFixed(1)} mm`,
      x0 + 120,
      base - (hp * scy) / 2,
      h > 0 ? C.green : C.red,
      13,
    )
    text(g, `contact angle θ = ${f.th}°  (${f.th < 90 ? 'wetting' : 'non-wetting'})`, 20, 24, C.text, 12)
    plotBox(
      g,
      { x: W * 0.55, y: 30, w: W * 0.4, h: H - 90 },
      [
        { x: dr, y: dr.map((d) => Math.abs(hOf(d)) * 1000), color: C.blue, label: '|h| [mm]' },
        { x: [v.d], y: [Math.abs(h) * 1000], color: C.orange, label: 'your tube' },
      ],
      { xlabel: 'tube diameter d [mm]', ylabel: '|h| [mm]', logy: true, logx: true },
    )
  }
  return (
    <Lab2D
      title="Surface tension and capillary rise"
      sub="h = 4σ cosθ / (ρ g d)"
      draw={draw}
      readout={`h=\\frac{4\\sigma\\cos\\theta}{\\rho g d}=${fmt(h * 1000, 1)}\\ \\text{mm}\\qquad \\Delta p_{droplet}=\\frac{2\\sigma}{R}=${fmt((2 * f.s) / (v.R / 1000), 0)}\\ \\text{Pa}\\quad \\Delta p_{bubble}=\\frac{4\\sigma}{R}=${fmt((4 * f.s) / (v.R / 1000), 0)}\\ \\text{Pa}`}
      controls={
        <>
          <Choice
            label="Liquid"
            value={v.f}
            options={[
              ['water', 'water'],
              ['hg', 'mercury'],
              ['alc', 'ethanol'],
            ]}
            onChange={(x) => set('f', x)}
          />
          <Slider
            label="d"
            name="tube diameter"
            def="Inside diameter of the glass tube; capillary rise scales as 1/d."
            value={v.d}
            min={0.2}
            max={10}
            step={0.1}
            unit=" mm"
            onChange={(x) => set('d', x)}
          />
          <Slider
            label="R"
            name="drop radius"
            def="Radius of a droplet or bubble, used for the excess internal pressure."
            value={v.R}
            min={0.05}
            max={5}
            step={0.05}
            unit=" mm"
            onChange={(x) => set('R', x)}
          />
          <Note>
            Wetting liquids climb the tube, non-wetting ones (mercury, θ ≈ 140°) are pushed down. This is why
            manometer tubes must be wide enough (or corrected) for accurate readings.
          </Note>
        </>
      }
    />
  )
}
