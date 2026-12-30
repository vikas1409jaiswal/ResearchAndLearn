import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L16Streamlines() {
  const [v, set] = useVals({ U: 1, m: 3, a: 1, mode: 'oval' })
  const k = v.m / (2 * Math.PI),
    sink = v.mode === 'oval' ? 1 : 0
  const vel = (x: number, y: number): [number, number] => {
    const r1 = (x + v.a) ** 2 + y * y + 1e-9,
      r2 = (x - v.a) ** 2 + y * y + 1e-9
    return [v.U + k * ((x + v.a) / r1 - (sink * (x - v.a)) / r2), k * (y / r1 - (sink * y) / r2)]
  }
  const trace = (x: number, y: number, dir: number) => {
    const pts: [number, number][] = [[x, y]]
    for (let i = 0; i < 900; i++) {
      const [u1, v1] = vel(x, y),
        s = (0.02 * dir) / Math.max(0.3, Math.hypot(u1, v1))
      const [u2, v2] = vel(x + u1 * s, y + v1 * s)
      x += 0.5 * (u1 + u2) * s
      y += 0.5 * (v1 + v2) * s
      if (Math.abs(x) > 5 || Math.abs(y) > 3.2 || (sink && Math.hypot(x - v.a, y) < 0.06)) break
      pts.push([x, y])
    }
    return pts
  }
  const xs = -v.a - (v.mode === 'oval' ? 0 : 0) // stagnation: solve u(x,0)=0 upstream of source
  let xst = xs - v.m / (2 * Math.PI * v.U) // half-body value
  if (v.mode === 'oval') xst = -v.a * Math.sqrt(1 + v.m / (Math.PI * v.U * v.a))
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const s = Math.min(w / 10, h / 6.4),
      ox = w / 2,
      oy = h / 2
    const P = (x: number, y: number): [number, number] => [ox + x * s, oy - y * s]
    const path = (pts: [number, number][], col: string, lw: number) => {
      g.strokeStyle = col
      g.lineWidth = lw
      g.beginPath()
      pts.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y))))
      g.stroke()
    }
    for (let y = -3; y <= 3; y += 0.4) path(trace(-5, y, 1), 'rgba(91,140,255,.7)', 1.2)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * Math.PI
      path(trace(-v.a + 0.08 * Math.cos(a), 0.08 * Math.sin(a), 1), C.orange, 1.2)
    }
    const dot = (x: number, c: string, t: string) => {
      g.fillStyle = c
      g.beginPath()
      g.arc(...P(x, 0), 5, 0, 7)
      g.fill()
      text(g, t, P(x, 0)[0] - 6, P(x, 0)[1] + 20, c, 12)
    }
    dot(-v.a, C.green, 'source')
    if (sink) dot(v.a, C.red, 'sink')
    dot(xst, C.yellow, 'stagnation')
    text(
      g,
      v.mode === 'oval'
        ? 'Rankine oval: uniform + source + sink (orange fluid comes from the source)'
        : 'half-body: uniform + source',
      14,
      22,
      C.text,
      13,
    )
  }
  const L = v.mode === 'oval' ? Math.abs(xst) : Math.abs(xst)
  return (
    <Lab2D
      title="Stream function & superposition: Rankine oval and half-body"
      sub="ψ = U y + (m/2π)(θ₁ − θ₂)"
      draw={draw}
      readout={`x_{stag}=${fmt(xst)}\\ \\text{m}\\qquad \\text{body half-length}\\approx${fmt(L)}\\ \\text{m}${v.mode === 'oval' ? `\\qquad L/a=\\sqrt{1+\\tfrac{m}{\\pi U a}}=${fmt(Math.sqrt(1 + v.m / (Math.PI * v.U * v.a)), 2)}` : `\\qquad \\text{far half-width}=\\tfrac{m}{2U}=${fmt(v.m / (2 * v.U))}`}`}
      controls={
        <>
          <Choice
            label="Body shape"
            value={v.mode}
            options={[
              ['oval', 'Rankine oval'],
              ['half', 'half-body'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider
            label="U"
            name="free-stream speed"
            def="Uniform flow speed from the left."
            value={v.U}
            min={0.2}
            max={3}
            step={0.1}
            unit=" m/s"
            onChange={(x) => set('U', x)}
          />
          <Slider
            label="m"
            name="source strength"
            def="Volume flow per unit depth emitted by the source (and absorbed by the sink)."
            value={v.m}
            min={0.5}
            max={8}
            step={0.1}
            unit=" m²/s"
            onChange={(x) => set('m', x)}
          />
          <Slider
            label="a"
            name="half spacing"
            def="Distance of source and sink from the origin."
            value={v.a}
            min={0.3}
            max={2.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('a', x)}
          />
          <Note>
            The orange streamlines mark the fluid that came from the source; the boundary between orange and
            blue is the dividing streamline ψ = 0, which can be replaced by a solid body without changing the
            outside flow. Raise m and the body fattens; raise U and it slims.
          </Note>
        </>
      }
    />
  )
}
