import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, text } from '@shared/draw'

const L1 = 1,
  L2 = 0.9
const ik = (x: number, y: number): [number, number] | null => {
  const c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2)
  if (Math.abs(c2) > 1) return null
  const t2 = -Math.acos(c2)
  return [Math.atan2(y, x) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2)), t2]
}
type Step = { label: string; to: [number, number]; grip?: 0 | 1 }

export default function L38Program() {
  const [v, set] = useVals({ px: 1.2, qx: -0.3, clr: 0.4, T: 1.2 })
  const base = 0.3
  const prog: Step[] = [
    { label: 'MOVE approach(pick)', to: [v.px, base + v.clr] },
    { label: 'MOVE pick (slow)', to: [v.px, base] },
    { label: 'GRASP', to: [v.px, base], grip: 1 },
    { label: 'MOVE depart', to: [v.px, base + v.clr], grip: 1 },
    { label: 'MOVE approach(place)', to: [v.qx, base + v.clr + 0.2], grip: 1 },
    { label: 'MOVE place (slow)', to: [v.qx, base + 0.02], grip: 1 },
    { label: 'RELEASE', to: [v.qx, base + 0.02], grip: 0 },
    { label: 'MOVE depart', to: [v.qx, base + v.clr + 0.2] },
  ]
  const start: [number, number] = [1.0, 1.2]
  const dur = (i: number) =>
    prog[i].label === 'GRASP' || prog[i].label === 'RELEASE'
      ? 0.5
      : prog[i].label.includes('slow')
        ? v.T * 0.7
        : v.T
  const total = prog.reduce((s, _, i) => s + dur(i), 0)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const k = Math.min(w, h) / 3.4,
      ox = w * 0.5,
      oy = h * 0.8
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(...P(-1.9, base - 0.04))
    g.lineTo(...P(1.9, base - 0.04))
    g.stroke()
    const tt = ((t % (total + 1)) + (total + 1)) % (total + 1)
    let acc = 0,
      from = start,
      cur = start,
      holding = false,
      step = -1,
      blocked = false
    for (let i = 0; i < prog.length; i++) {
      const d = dur(i)
      if (tt < acc + d || i === prog.length - 1) {
        const s = Math.min(1, Math.max(0, (tt - acc) / d)),
          e = s * s * (3 - 2 * s)
        cur = [from[0] + (prog[i].to[0] - from[0]) * e, from[1] + (prog[i].to[1] - from[1]) * e]
        holding = !!prog[i].grip && (prog[i].label !== 'RELEASE' || s < 0.5)
        step = i
        break
      }
      acc += d
      from = prog[i].to
    }
    // box location
    const boxPos: [number, number] = holding
      ? cur
      : step >= 6 || step === 6
        ? [v.qx, base + 0.02]
        : tt >= total
          ? [v.qx, base]
          : [v.px, base]
    g.fillStyle = C.orange
    const [bx, by] = P(boxPos[0], boxPos[1])
    g.fillRect(bx - 9, by - 18, 18, 18)
    const sol = ik(cur[0], cur[1])
    if (sol) {
      const e: [number, number] = [L1 * Math.cos(sol[0]), L1 * Math.sin(sol[0])]
      g.strokeStyle = C.blue
      g.lineWidth = 8
      g.lineCap = 'round'
      g.beginPath()
      g.moveTo(...P(0, 0))
      g.lineTo(...P(...e))
      g.lineTo(...P(...cur))
      g.stroke()
    } else {
      blocked = true
      text(g, 'target outside workspace', 16, 24, C.red, 14)
    }
    g.strokeStyle = C.green
    g.lineWidth = 2
    g.setLineDash([4, 5])
    g.beginPath()
    let pp = start
    g.moveTo(...P(...pp))
    for (const s of prog) {
      g.lineTo(...P(...s.to))
      pp = s.to
    }
    g.stroke()
    g.setLineDash([])
    prog.forEach((s, i) =>
      text(
        g,
        `${i + 1}. ${s.label}`,
        14,
        h - 14 - (prog.length - 1 - i) * 16,
        i === step ? C.yellow : C.text,
        12,
      ),
    )
    void blocked
  }
  return (
    <Lab2D
      title="Robot program: a pick-and-place sequence"
      sub="approach → pick → depart → approach → place"
      draw={draw}
      animate
      readout={`T_{cycle}=${num(total, 1)}\\ \\text{s}\\qquad \\text{approach clearance}=${num(v.clr, 2)}\\ \\text{m}\\qquad \\text{rate}=${num(3600 / (total + 1), 0)}\\ \\text{picks/h}`}
      controls={
        <>
          <Slider
            label="x_{pick}"
            name="pick position"
            def="x of the part to pick up, on the table."
            value={v.px}
            min={0.5}
            max={1.7}
            step={0.05}
            unit=" m"
            onChange={(x) => set('px', x)}
          />
          <Slider
            label="x_{place}"
            name="place position"
            def="x where the part is put down."
            value={v.qx}
            min={-1.7}
            max={0.5}
            step={0.05}
            unit=" m"
            onChange={(x) => set('qx', x)}
          />
          <Slider
            label="clr"
            name="approach clearance"
            def="Height of the approach/depart point above the part (Craig's 'above the object' frame)."
            value={v.clr}
            min={0.1}
            max={0.8}
            step={0.05}
            unit=" m"
            onChange={(x) => set('clr', x)}
          />
          <Slider
            label="T"
            name="segment time"
            def="Duration of each free move; the final descent to the part uses 70 % of this."
            value={v.T}
            min={0.4}
            max={3}
            step={0.1}
            unit=" s"
            onChange={(x) => set('T', x)}
          />
          <Note>
            Real programs are sequences of motion statements to <i>frames</i> (approach, pick, depart), slow
            at contact and fast in free space. Shorten the clearance and T to cut the cycle time, until the
            arm can no longer reach a point.
          </Note>
        </>
      }
    />
  )
}
