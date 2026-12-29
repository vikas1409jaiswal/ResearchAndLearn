import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

const SHAPES = [
  { n: 'hoop', k: 1, col: '#ff5560' },
  { n: 'solid disc', k: 0.5, col: '#ffb347' },
  { n: 'solid sphere', k: 0.4, col: '#3ddc84' },
  { n: 'sliding block', k: 0, col: '#5b8cff' },
]
export default function L14Rolling() {
  const [v, set] = useVals({ th: 20, mu: 0.4 })
  const th = (v.th * Math.PI) / 180,
    g0 = 9.81
  const rows = SHAPES.map((s, i) => {
    if (i === 3) return { ...s, a: g0 * Math.sin(th), slips: false, fneed: 0 }
    const a = (g0 * Math.sin(th)) / (1 + s.k),
      fneed = (s.k / (1 + s.k)) * Math.tan(th) // f / N
    const slips = fneed > v.mu
    return { ...s, a: slips ? g0 * (Math.sin(th) - v.mu * Math.cos(th)) : a, slips, fneed }
  })
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const L = W - 160,
      x0 = 60,
      y0 = 40
    const Tm = 3,
      t = tm % Tm
    rows.forEach((r, i) => {
      const yy = y0 + (i * (H - 100)) / 4,
        d = Math.min(L, 0.5 * r.a * t * t * 40)
      const ex = x0 + L,
        ey = yy + L * Math.tan(th) * 0.12
      g.strokeStyle = C.axis
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(x0, yy + 24)
      g.lineTo(ex, yy + 24 + (ey - yy))
      g.stroke()
      const px = x0 + d,
        py = yy + 24 + (d / L) * (ey - yy),
        rad = 14
      g.fillStyle = r.col
      if (i === 3) g.fillRect(px - rad, py - 2 * rad, 2 * rad, 2 * rad)
      else {
        g.beginPath()
        g.arc(px, py - rad, rad, 0, 7)
        g.fill()
        g.strokeStyle = '#000'
        g.lineWidth = 2
        const ang = r.slips ? (d * 0.3) / rad : d / rad
        g.beginPath()
        g.moveTo(px, py - rad)
        g.lineTo(px + rad * Math.cos(ang), py - rad + rad * Math.sin(ang))
        g.stroke()
      }
      text(
        g,
        `${r.n}: a = ${r.a.toFixed(2)} m/s²${r.slips ? '  (slipping)' : ''}`,
        x0 + 6,
        yy + 12,
        r.col,
        12,
      )
    })
  }
  return (
    <Lab2D
      title="Plane kinetics: rolling versus sliding"
      sub="a = g sinθ / (1 + k²/r²) — the mass moment of inertia decides who wins the race"
      animate
      draw={draw}
      readout={`a=\\dfrac{g\\sin\\theta}{1+k^2/r^2}\\quad \\text{hoop }${fmt(rows[0].a, 2)},\\ \\text{disc }${fmt(rows[1].a, 2)},\\ \\text{sphere }${fmt(rows[2].a, 2)},\\ \\text{block }${fmt(rows[3].a, 2)}\\ \\text{m/s}^2\\quad \\mu_{req}=\\dfrac{k^2/r^2}{1+k^2/r^2}\\tan\\theta:\\ ${fmt(rows[0].fneed, 2)},\\ ${fmt(rows[1].fneed, 2)},\\ ${fmt(rows[2].fneed, 2)}`}
      controls={
        <>
          <Slider
            label="\theta"
            name="incline angle"
            def="Angle of the plane."
            value={v.th}
            min={5}
            max={60}
            step={1}
            unit="°"
            onChange={(q) => set('th', q)}
          />
          <Slider
            label="\mu"
            name="friction coefficient"
            def="Static friction available at the contact; if the needed value is greater the body slips."
            value={v.mu}
            min={0.05}
            max={0.8}
            step={0.01}
            unit=""
            onChange={(q) => set('mu', q)}
          />
          <Note>
            For rolling without slipping, a = rα and ΣF = ma, ΣM_G = Iα give a = g sinθ/(1 + k²/r²), k =
            radius of gyration. A hoop (k = r) accelerates at g sinθ/2, a disc at 2/3 g sinθ, a sphere at 5/7
            g sinθ; a frictionless block wins with g sinθ — some of the potential energy goes into rotation
            for the rolling bodies. Friction must supply f = m a·k²/r² ≤ μN: steep slopes make the hoop slip
            first.
          </Note>
        </>
      }
    />
  )
}
