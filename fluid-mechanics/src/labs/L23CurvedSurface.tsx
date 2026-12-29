import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L23CurvedSurface() {
  const [v, set] = useVals({ R: 2, H: 1, w: 3 })
  const rg = 9810
  const Fh = rg * v.w * (v.H * v.R + (v.R * v.R) / 2),
    Fv = rg * v.w * (v.R * v.H + (Math.PI * v.R * v.R) / 4)
  const F = Math.hypot(Fh, Fv),
    ang = (Math.atan2(Fv, Fh) * 180) / Math.PI
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const s = Math.min((W * 0.5) / (v.R + 1), (Hh - 80) / (v.R + v.H + 0.5)),
      ox = W * 0.35,
      oy = Hh - 40 - v.R * s
    const P = (x: number, y: number): [number, number] => [ox + x * s, oy - y * s]
    g.fillStyle = 'rgba(40,110,200,.35)'
    g.beginPath()
    g.moveTo(...P(-0.5, v.H))
    g.lineTo(...P(v.R, v.H))
    g.lineTo(...P(v.R, 0))
    for (let a = 0; a >= -90; a -= 3)
      g.lineTo(...P(v.R * Math.cos((a * Math.PI) / 180), v.R * Math.sin((a * Math.PI) / 180)))
    g.lineTo(...P(-0.5, -v.R))
    g.closePath()
    g.fill()
    g.strokeStyle = C.axis
    g.lineWidth = 4
    g.beginPath()
    for (let a = 0; a >= -90; a -= 3) {
      const p = P(v.R * Math.cos((a * Math.PI) / 180), v.R * Math.sin((a * Math.PI) / 180))
      a === 0 ? g.moveTo(...p) : g.lineTo(...p)
    }
    g.stroke()
    g.strokeStyle = C.cyan
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(...P(-0.5, v.H))
    g.lineTo(...P(v.R, v.H))
    g.stroke()
    text(g, 'free surface', ox - 40, P(0, v.H)[1] - 6, C.cyan, 11)
    for (let a = -6; a > -90; a -= 12) {
      const ar = (a * Math.PI) / 180,
        p = (v.H - v.R * Math.sin(ar)) / (v.H + v.R),
        L = 0.35 + 0.6 * p,
        [x, y] = P(v.R * Math.cos(ar), v.R * Math.sin(ar))
      arrow(g, x - Math.cos(ar) * L * s, y + Math.sin(ar) * L * s, x, y, 'rgba(255,179,71,.8)', 1.5, 6)
    }
    const [ax, ay] = P(0, 0)
    g.fillStyle = C.text
    g.beginPath()
    g.arc(ax, ay, 4, 0, 7)
    g.fill()
    text(g, 'O', ax - 14, ay - 6, C.text, 12)
    arrow(g, ax, ay, ax + 80, ay, C.red, 3, 10)
    arrow(g, ax, ay, ax, ay + 80 * Math.min(2, Fv / Fh), C.green, 3, 10)
    text(g, `F_H = ${(Fh / 1000).toFixed(1)} kN →`, ax + 50, ay - 6, C.red, 12)
    text(g, `F_V = ${(Fv / 1000).toFixed(1)} kN ↓`, ax + 8, ay + 80 * Math.min(2, Fv / Fh) + 16, C.green, 12)
  }
  return (
    <Lab2D
      title="Hydrostatic force on a curved (quarter-circle) surface"
      sub="F_H = ρg h_c A_proj , F_V = ρg × (volume above)"
      draw={draw}
      readout={`F_H=${fmt(Fh / 1000, 1)}\\ \\text{kN}\\quad F_V=${fmt(Fv / 1000, 1)}\\ \\text{kN}\\quad F=${fmt(F / 1000, 1)}\\ \\text{kN}\\ (${fmt(ang, 1)}^\\circ\\ \\text{below horizontal})`}
      controls={
        <>
          <Slider
            label="R"
            name="radius"
            def="Radius of the quarter-circular surface."
            value={v.R}
            min={0.5}
            max={4}
            step={0.1}
            unit=" m"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="H"
            name="head above centre"
            def="Height of the free surface above the circle's centre O."
            value={v.H}
            min={0}
            max={4}
            step={0.1}
            unit=" m"
            onChange={(x) => set('H', x)}
          />
          <Slider
            label="w"
            name="width"
            def="Depth of the surface into the page."
            value={v.w}
            min={1}
            max={6}
            step={0.5}
            unit=" m"
            onChange={(x) => set('w', x)}
          />
          <Note>
            Split the force: the horizontal part equals the force on the vertical projection of the surface;
            the vertical part is the weight of the liquid above the surface up to the free surface. Because
            every pressure force on a circular arc is normal to it, the resultant always passes through the
            centre O.
          </Note>
        </>
      }
    />
  )
}
