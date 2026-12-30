import { reducedMotion } from '@shared/three/useClock'
import { useRef, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useRaf, useVals } from '@shared/vals'
import { R2D, num } from '../lib/math'
import { C, arrow, text } from '@shared/draw'

const L = [1, 0.9, 0.7],
  REACH = L[0] + L[1] + L[2]
type Pt = [number, number]
function joints(q: number[]): Pt[] {
  const p: Pt[] = [[0, 0]]
  let a = 0
  q.forEach((qi, i) => {
    a += qi
    const l = p[i]
    p.push([l[0] + L[i] * Math.cos(a), l[1] + L[i] * Math.sin(a)])
  })
  return p
}
function jac(q: number[]): number[][] {
  const p = joints(q),
    t = p[3]
  return [0, 1, 2].reduce(
    (J, i) => {
      J[0][i] = -(t[1] - p[i][1])
      J[1][i] = t[0] - p[i][0]
      return J
    },
    [
      [0, 0, 0],
      [0, 0, 0],
    ],
  )
}
/** Minimum distance from the obstacle centre to the sampled links. */
function clearance(q: number[], o: Pt): number {
  const p = joints(q)
  let m = 9
  for (let i = 0; i < 3; i++)
    for (let s = 0; s <= 1; s += 0.1)
      m = Math.min(
        m,
        Math.hypot(
          p[i][0] + (p[i + 1][0] - p[i][0]) * s - o[0],
          p[i][1] + (p[i + 1][1] - p[i][1]) * s - o[1],
        ),
      )
  return m
}
const manip = (J: number[][]) => {
  const a = J[0][0] ** 2 + J[0][1] ** 2 + J[0][2] ** 2,
    b = J[0][0] * J[1][0] + J[0][1] * J[1][1] + J[0][2] * J[1][2],
    c = J[1][0] ** 2 + J[1][1] ** 2 + J[1][2] ** 2
  return Math.sqrt(Math.max(0, a * c - b * b))
}

export default function L25Redundancy() {
  const [v, set] = useVals<{
    tx: number
    ty: number
    ox: number
    oy: number
    k: number
    sec: string
    orbit: boolean
  }>({ tx: 1.6, ty: 1.2, ox: 0.9, oy: 1.0, k: 3, sec: 'obstacle', orbit: false })
  const sim = useRef({ q: [0.6, 0.5, 0.4], ph: 0, trace: [] as Pt[] })
  const [, force] = useState(0)
  const [run, setRun] = useState(() => !reducedMotion())
  const vr = useRef(v)
  vr.current = v
  useRaf((dt) => {
    const s = sim.current,
      p = vr.current
    if (p.orbit) s.ph += dt * 0.6
    const tgt: Pt = p.orbit ? [1.5 + 0.7 * Math.cos(s.ph), 0.6 + 0.9 * Math.sin(s.ph)] : [p.tx, p.ty]
    for (let it = 0; it < 4; it++) {
      const h = dt / 4,
        J = jac(s.q),
        tip = joints(s.q)[3],
        lam = 0.02
      const e: Pt = [tgt[0] - tip[0], tgt[1] - tip[1]]
      // damped least squares  J⁺ = Jᵀ (J Jᵀ + λ²I)⁻¹
      const a = J[0][0] ** 2 + J[0][1] ** 2 + J[0][2] ** 2 + lam,
        b = J[0][0] * J[1][0] + J[0][1] * J[1][1] + J[0][2] * J[1][2],
        c = J[1][0] ** 2 + J[1][1] ** 2 + J[1][2] ** 2 + lam
      const d = a * c - b * b,
        inv = [
          [c / d, -b / d],
          [-b / d, a / d],
        ]
      const Jp = [0, 1, 2].map((i) => [
        J[0][i] * inv[0][0] + J[1][i] * inv[1][0],
        J[0][i] * inv[0][1] + J[1][i] * inv[1][1],
      ])
      const dq1 = Jp.map((r) => r[0] * e[0] * 6 + r[1] * e[1] * 6)
      // secondary task gradient z
      let z = [0, 0, 0]
      if (p.sec === 'obstacle') {
        const o: Pt = [p.ox, p.oy],
          base = clearance(s.q, o)
        z = s.q.map((_, i) => {
          const q2 = s.q.slice()
          q2[i] += 1e-3
          return (clearance(q2, o) - base) / 1e-3
        })
      } else if (p.sec === 'posture') z = [0 - s.q[0] + 0.8, -s.q[1] + 0.9, -s.q[2] + 0.5]
      // null-space projection  (I − J⁺J) z
      const Jz = [
        J[0][0] * z[0] + J[0][1] * z[1] + J[0][2] * z[2],
        J[1][0] * z[0] + J[1][1] * z[1] + J[1][2] * z[2],
      ]
      const w = [inv[0][0] * Jz[0] + inv[0][1] * Jz[1], inv[1][0] * Jz[0] + inv[1][1] * Jz[1]]
      const nz = z.map((zi, i) => zi - (J[0][i] * w[0] + J[1][i] * w[1]))
      s.q = s.q.map((qi, i) => qi + h * (dq1[i] + p.k * nz[i]))
    }
    s.trace.push(joints(s.q)[3])
    if (s.trace.length > 120) s.trace.shift()
    force((n) => n + 1)
  }, run)
  const s = sim.current,
    pts = joints(s.q),
    J = jac(s.q),
    clr = clearance(s.q, [v.ox, v.oy]) - 0.18
  const tgt: Pt = v.orbit ? [1.5 + 0.7 * Math.cos(s.ph), 0.6 + 0.9 * Math.sin(s.ph)] : [v.tx, v.ty]
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const k = Math.min(w, h * 1.1) / 5.6,
      ox = w * 0.3,
      oy = h * 0.72
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    g.strokeStyle = C.grid
    g.setLineDash([4, 4])
    g.beginPath()
    g.arc(ox, oy, REACH * k, 0, 2 * Math.PI)
    g.stroke()
    g.setLineDash([])
    g.strokeStyle = C.cyan
    g.lineWidth = 1.5
    g.beginPath()
    s.trace.forEach((t, i) => (i ? g.lineTo(...P(...t)) : g.moveTo(...P(...t))))
    g.stroke()
    g.fillStyle = clr < 0 ? 'rgba(255,85,96,.55)' : 'rgba(255,85,96,.25)'
    g.beginPath()
    g.arc(...P(v.ox, v.oy), 0.18 * k, 0, 2 * Math.PI)
    g.fill()
    g.strokeStyle = C.red
    g.lineWidth = 2
    g.stroke()
    g.strokeStyle = C.green
    g.lineWidth = 2
    const [gx, gy] = P(...tgt)
    g.beginPath()
    g.moveTo(gx - 8, gy)
    g.lineTo(gx + 8, gy)
    g.moveTo(gx, gy - 8)
    g.lineTo(gx, gy + 8)
    g.stroke()
    g.lineCap = 'round'
    g.lineWidth = 9
    pts.slice(0, 3).forEach((a, i) => {
      g.strokeStyle = [C.blue, C.purple, C.orange][i]
      g.beginPath()
      g.moveTo(...P(...a))
      g.lineTo(...P(...pts[i + 1]))
      g.stroke()
    })
    g.fillStyle = C.text
    pts.forEach((a) => {
      g.beginPath()
      g.arc(...P(...a), 5, 0, 2 * Math.PI)
      g.fill()
    })
    // plot of joint angles
    const bx = w * 0.62,
      by = 30,
      bw = w * 0.34,
      bh = h * 0.3
    g.strokeStyle = C.axis
    g.strokeRect(bx, by, bw, bh)
    text(g, 'joint angles (current)', bx, by - 8, C.text, 11)
    s.q.forEach((q, i) => {
      const val = (q * R2D) / 360
      const yy = by + bh * (0.5 - Math.max(-0.5, Math.min(0.5, val)))
      g.fillStyle = [C.blue, C.purple, C.orange][i]
      g.fillRect(bx + 20 + i * (bw / 3), Math.min(yy, by + bh / 2), 18, Math.abs(yy - (by + bh / 2)))
      text(g, `q${i + 1}=${Math.round(q * R2D)}°`, bx + 6 + i * (bw / 3), by + bh + 14, C.text, 11)
    })
    arrow(g, ...P(...pts[3]), ...P(...tgt), C.green, 1, 6)
    text(g, 'target', gx + 10, gy - 8, C.green)
  }
  return (
    <Lab2D
      title="Redundant 3R arm: pseudo-inverse and null-space motion"
      sub="2 task equations, 3 joints → 1-D self-motion"
      draw={draw}
      readout={`\\dot q=J^{+}\\dot x+(I-J^{+}J)\\,k\\,\\nabla H\\qquad w=\\sqrt{\\det JJ^T}=${num(manip(J), 3)}\\qquad \\text{obstacle clearance}=${num(clr, 2)}\\ \\text{m}`}
      controls={
        <>
          <Slider
            label="x_{target}"
            value={v.tx}
            min={-0.5}
            max={2.4}
            step={0.05}
            unit=" m"
            onChange={(x) => set('tx', x)}
          />
          <Slider
            label="y_{target}"
            value={v.ty}
            min={-1.5}
            max={2.4}
            step={0.05}
            unit=" m"
            onChange={(x) => set('ty', x)}
          />
          <Slider
            label="x_{obs}"
            name="obstacle x"
            def="x-position of the red obstacle the elbow should keep away from."
            value={v.ox}
            min={-0.5}
            max={2.4}
            step={0.05}
            unit=" m"
            onChange={(x) => set('ox', x)}
          />
          <Slider
            label="y_{obs}"
            name="obstacle y"
            def="y-position of the red obstacle."
            value={v.oy}
            min={-1}
            max={2.4}
            step={0.05}
            unit=" m"
            onChange={(x) => set('oy', x)}
          />
          <Slider
            label="k"
            name="null-space gain"
            def="How strongly the secondary goal pushes the arm in the null space. It cannot move the tip — only reshape the arm."
            value={v.k}
            min={0}
            max={10}
            step={0.5}
            unit=""
            onChange={(x) => set('k', x)}
          />
          <Choice
            label="Secondary task"
            value={v.sec as 'none'}
            options={[
              ['none', 'no 2nd task'],
              ['obstacle', 'avoid obstacle'],
              ['posture', 'preferred posture'],
            ]}
            onChange={(x) => set('sec', x)}
          />
          <Btn on={v.orbit} onClick={() => set('orbit', !v.orbit)}>
            {v.orbit ? '■ Stop orbit' : '↻ Orbit target'}
          </Btn>
          <Btn on={run} onClick={() => setRun(!run)}>
            {run ? '⏸ Pause' : '▶ Run'}
          </Btn>
          <Note>
            With <i>no 2nd task</i> the arm drifts wherever least-squares sends it. Put the red obstacle on
            the arm and switch to <b>avoid obstacle</b>: the tip stays on target (cyan trail unchanged) while
            the elbow swings away — pure null-space motion.
          </Note>
        </>
      }
    />
  )
}
