import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { useVals } from '@shared/vals'
import { D2R, num } from '../lib/math'
import { C, arrow, text } from '@shared/draw'

const L = [1, 0.8, 0.5]

export default function L36VelocityProp() {
  const [v, set] = useVals({ t1: 30, t2: 50, t3: -30, d1: 40, d2: -30, d3: 60 })
  const th = [v.t1 * D2R, v.t2 * D2R, v.t3 * D2R],
    td = [v.d1 * D2R, v.d2 * D2R, v.d3 * D2R]
  // outward iteration (planar): ω_i = ω_{i-1} + θ̇_i ;  v_i = v_{i-1} + ω_{i-1} × (p_i − p_{i-1})
  const p: [number, number][] = [[0, 0]],
    vel: [number, number][] = [[0, 0]],
    om: number[] = [0]
  let a = 0
  for (let i = 0; i < 3; i++) {
    a += th[i]
    const r: [number, number] = [L[i] * Math.cos(a), L[i] * Math.sin(a)]
    const wPrev = om[i],
      vPrev = vel[i]
    p.push([p[i][0] + r[0], p[i][1] + r[1]])
    om.push(wPrev + td[i])
    // velocity of the NEW joint (tip of link i): v_{i-1,origin} + ω_i × r  (ω_i includes θ̇_i since r is a point on link i)
    vel.push([vPrev[0] - om[i + 1] * r[1], vPrev[1] + om[i + 1] * r[0]])
  }
  // Jacobian check: J θ̇
  const tip = p[3]
  const Jv: [number, number] = [0, 0]
  for (let i = 0; i < 3; i++) {
    Jv[0] += -(tip[1] - p[i][1]) * td[i]
    Jv[1] += (tip[0] - p[i][0]) * td[i]
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const k = Math.min(w, h) / 5,
      ox = w * 0.4,
      oy = h * 0.62
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    g.strokeStyle = C.blue
    g.lineWidth = 8
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(...P(...p[0]))
    for (let i = 1; i <= 3; i++) g.lineTo(...P(...p[i]))
    g.stroke()
    const sc = 0.35
    for (let i = 1; i <= 3; i++) {
      const [x0, y0] = P(...p[i]),
        s = vel[i]
      arrow(g, x0, y0, x0 + s[0] * sc * k, y0 - s[1] * sc * k, i === 3 ? C.red : C.orange, 3, 10)
      text(g, `v${i} = ${num(Math.hypot(...s), 2)}`, x0 + 10, y0 + 18, i === 3 ? C.red : C.orange, 12)
      g.fillStyle = C.text
      g.beginPath()
      g.arc(x0, y0, 5, 0, 2 * Math.PI)
      g.fill()
    }
    g.fillStyle = C.text
    g.beginPath()
    g.arc(...P(0, 0), 5, 0, 2 * Math.PI)
    g.fill()
  }
  return (
    <Lab2D
      title="Velocity propagation along the links (outward iteration)"
      sub="ω_{i+1} = ω_i + θ̇_{i+1}ẑ ; v_{i+1} = v_i + ω_i × r"
      draw={draw}
      readout={`\\omega=(${om
        .slice(1)
        .map((x) => num(x, 2))
        .join(
          ',\\ ',
        )})\\ \\text{rad/s}\\qquad v_{tip}=(${num(vel[3][0])},\\ ${num(vel[3][1])})\\qquad J\\dot\\theta=(${num(Jv[0])},\\ ${num(Jv[1])})`}
      controls={
        <>
          <Slider
            label="\theta_1"
            value={v.t1}
            min={-180}
            max={180}
            unit="°"
            onChange={(x) => set('t1', x)}
          />
          <Slider
            label="\theta_2"
            value={v.t2}
            min={-170}
            max={170}
            unit="°"
            onChange={(x) => set('t2', x)}
          />
          <Slider
            label="\theta_3"
            value={v.t3}
            min={-170}
            max={170}
            unit="°"
            onChange={(x) => set('t3', x)}
          />
          <Slider
            label="\dot\theta_1"
            name="joint 1 rate"
            def="Angular rate of joint 1 in degrees per second."
            value={v.d1}
            min={-120}
            max={120}
            unit="°/s"
            onChange={(x) => set('d1', x)}
          />
          <Slider
            label="\dot\theta_2"
            name="joint 2 rate"
            def="Angular rate of joint 2 relative to link 1."
            value={v.d2}
            min={-120}
            max={120}
            unit="°/s"
            onChange={(x) => set('d2', x)}
          />
          <Slider
            label="\dot\theta_3"
            name="joint 3 rate"
            def="Angular rate of joint 3 relative to link 2."
            value={v.d3}
            min={-120}
            max={120}
            unit="°/s"
            onChange={(x) => set('d3', x)}
          />
          <Note>
            Each link adds its own joint rate to the angular velocity of the one before it, and the linear
            velocity of the next joint is the previous one plus ω × (link vector). The tip result always
            equals J θ̇ from <LessonLink id="13" /> — two routes to the same Jacobian.
          </Note>
        </>
      }
    />
  )
}
