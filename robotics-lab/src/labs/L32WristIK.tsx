import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { D2R, R2D, num } from '../lib/math'
import { C, text } from '@shared/draw'

const L1 = 1,
  L2 = 0.8,
  L3 = 0.4
/** Planar 3R IK: pose (x,y,φ) → wrist point → 2R solution → θ3 = φ−θ1−θ2. */
function ik(x: number, y: number, phi: number, elbow: 1 | -1) {
  const wx = x - L3 * Math.cos(phi),
    wy = y - L3 * Math.sin(phi)
  const c2 = (wx * wx + wy * wy - L1 * L1 - L2 * L2) / (2 * L1 * L2)
  if (Math.abs(c2) > 1) return null
  const t2 = elbow * Math.acos(c2)
  const t1 = Math.atan2(wy, wx) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2))
  return { t1, t2, t3: phi - t1 - t2, wx, wy }
}

export default function L32WristIK() {
  const [v, set] = useVals({ x: 1.3, y: 0.9, phi: 30, el: 'down' })
  const phi = v.phi * D2R
  const sol = ik(v.x, v.y, phi, v.el === 'down' ? -1 : 1),
    alt = ik(v.x, v.y, phi, v.el === 'down' ? 1 : -1)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const k = Math.min(w, h) / 5.2,
      ox = w * 0.42,
      oy = h * 0.6
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    g.strokeStyle = C.grid
    g.lineWidth = 1
    for (const r of [L1 + L2, Math.abs(L1 - L2)]) {
      g.beginPath()
      g.arc(ox, oy, r * k, 0, 2 * Math.PI)
      g.stroke()
    }
    const arm = (s: NonNullable<ReturnType<typeof ik>>, color: string, lw: number) => {
      const e: [number, number] = [L1 * Math.cos(s.t1), L1 * Math.sin(s.t1)],
        wr: [number, number] = [e[0] + L2 * Math.cos(s.t1 + s.t2), e[1] + L2 * Math.sin(s.t1 + s.t2)]
      g.strokeStyle = color
      g.lineWidth = lw
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(...P(0, 0))
      g.lineTo(...P(...e))
      g.lineTo(...P(...wr))
      g.lineTo(...P(v.x, v.y))
      g.stroke()
    }
    if (alt) arm(alt, 'rgba(180,140,255,.45)', 5)
    if (sol) arm(sol, C.blue, 8)
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(...P(v.x, v.y), 6, 0, 2 * Math.PI)
    g.fill()
    if (sol) {
      g.fillStyle = C.green
      g.beginPath()
      g.arc(...P(sol.wx, sol.wy), 5, 0, 2 * Math.PI)
      g.fill()
      text(g, 'wrist point', P(sol.wx, sol.wy)[0] + 8, P(sol.wx, sol.wy)[1] - 8, C.green, 12)
    } else text(g, 'wrist point outside the reach of links 1–2: no solution', 16, 24, C.red, 14)
    text(g, 'purple: the other elbow solution', 16, h - 14, C.purple, 12)
  }
  return (
    <Lab2D
      title="Closed-form IK of a 3R arm with end orientation"
      sub="wrist point → 2R → θ₃ = φ − θ₁ − θ₂"
      draw={draw}
      readout={
        sol
          ? `\\theta=\\big(${num(sol.t1 * R2D, 1)}^\\circ,\\ ${num(sol.t2 * R2D, 1)}^\\circ,\\ ${num(sol.t3 * R2D, 1)}^\\circ\\big)\\qquad p_w=(${num(sol.wx)},\\ ${num(sol.wy)})`
          : '\\text{unreachable pose}'
      }
      controls={
        <>
          <Slider
            label="x"
            name="tool x"
            def="Desired x of the tool tip (L1 = 1, L2 = 0.8, L3 = 0.4)."
            value={v.x}
            min={-2}
            max={2}
            step={0.05}
            onChange={(a) => set('x', a)}
          />
          <Slider
            label="y"
            name="tool y"
            def="Desired y of the tool tip."
            value={v.y}
            min={-2}
            max={2}
            step={0.05}
            onChange={(a) => set('y', a)}
          />
          <Slider
            label="\phi"
            name="tool orientation"
            def="Desired angle of the last link relative to the x-axis: θ₁+θ₂+θ₃."
            value={v.phi}
            min={-180}
            max={180}
            unit="°"
            onChange={(a) => set('phi', a)}
          />
          <Choice
            label="Elbow configuration"
            value={v.el}
            options={[
              ['down', 'elbow down'],
              ['up', 'elbow up'],
            ]}
            onChange={(a) => set('el', a)}
          />
          <Note>
            Subtract the last link along φ to get the wrist point, solve the 2R problem for it, then θ₃ takes
            up the remaining orientation. Move the tip far away: the wrist point leaves the annulus and no
            solution exists, even though the tip itself may look reachable.
          </Note>
        </>
      }
    />
  )
}
