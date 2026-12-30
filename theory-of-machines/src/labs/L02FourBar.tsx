import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { reducedMotion } from '@shared/three/useClock'
import { C, text } from '@shared/draw'

type P = [number, number]
export default function L02FourBar() {
  const [a, setA] = useState(2),
    [b, setB] = useState(5),
    [c, setC] = useState(4),
    [th0, setTh] = useState(60),
    [run, setRun] = useState(() => !reducedMotion())
  const d = 5,
    cp = 0.5
  const solve = (th: number): { B: P; C: P; P: P } | null => {
    const B: P = [a * Math.cos(th), a * Math.sin(th)],
      D: P = [d, 0]
    const dx = D[0] - B[0],
      dy = D[1] - B[1],
      e = Math.hypot(dx, dy)
    if (e > b + c || e < Math.abs(b - c) || e < 1e-9) return null
    const p = (b * b - c * c + e * e) / (2 * e),
      hh = Math.sqrt(Math.max(0, b * b - p * p)),
      ux = dx / e,
      uy = dy / e
    const Cc: P = [B[0] + p * ux - hh * uy, B[1] + p * uy + hh * ux]
    const cx = (Cc[0] - B[0]) / b,
      cy = (Cc[1] - B[1]) / b
    return { B, C: Cc, P: [B[0] + 0.6 * b * cx - cp * 2 * cy, B[1] + 0.6 * b * cy + cp * 2 * cx] }
  }
  const links = [a, b, c, d].sort((x, y) => x - y),
    grashof = links[0] + links[3] <= links[1] + links[2]
  const shortest = Math.min(a, b, c, d)
  const kind = !grashof
    ? 'Non-Grashof: triple rocker'
    : shortest === a
      ? 'Grashof: crank–rocker (crank is shortest)'
      : shortest === d
        ? 'Grashof: double-crank (drag link)'
        : 'Grashof: double-rocker (coupler shortest)'
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, tm: number) => {
    const sc = Math.min((w - 120) / 11, (h - 60) / 9),
      ox = w / 2 - (d / 2) * sc,
      oy = h * 0.6
    const T = ([x, y]: P): P => [ox + x * sc, oy - y * sc]
    // coupler curve
    g.strokeStyle = '#3a4a6b'
    g.lineWidth = 2
    g.beginPath()
    let pen = false
    for (let k = 0; k <= 360; k += 2) {
      const s = solve((k * Math.PI) / 180)
      if (!s) {
        pen = false
        continue
      }
      const [x, y] = T(s.P)
      if (pen) g.lineTo(x, y)
      else g.moveTo(x, y)
      pen = true
    }
    g.stroke()
    const deg = run ? (tm * 45) % 360 : th0
    const s = solve((deg * Math.PI) / 180)
    g.fillStyle = C.axis
    for (const x of [0, d]) {
      const [px, py] = T([x, 0])
      g.beginPath()
      g.moveTo(px, py)
      g.lineTo(px - 10, py + 20)
      g.lineTo(px + 10, py + 20)
      g.fill()
    }
    g.strokeStyle = C.axis
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(...T([0, 0]))
    g.lineTo(...T([d, 0]))
    g.stroke()
    if (!s) {
      text(g, 'crank cannot turn to this angle — mechanism locks', 20, 30, C.red, 14)
      return
    }
    const lk = (p: P, q: P, col: string) => {
      g.strokeStyle = col
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(...T(p))
      g.lineTo(...T(q))
      g.stroke()
    }
    lk([0, 0], s.B, C.blue)
    lk(s.B, s.C, C.green)
    lk(s.C, [d, 0], C.orange)
    g.strokeStyle = C.green
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(...T(s.B))
    g.lineTo(...T(s.P))
    g.lineTo(...T(s.C))
    g.stroke()
    g.fillStyle = C.red
    g.beginPath()
    g.arc(...T(s.P), 6, 0, 7)
    g.fill()
    g.fillStyle = '#fff'
    for (const p of [[0, 0], s.B, s.C, [d, 0]] as P[]) {
      g.beginPath()
      g.arc(...T(p), 5, 0, 7)
      g.fill()
    }
    text(g, kind, 20, 28, grashof ? C.green : C.orange, 15)
    text(g, 'grey curve: coupler-point path over a full crank turn', 20, 50, C.axis, 12)
  }
  return (
    <Lab2D
      title="Four-bar linkage — Grashof condition and coupler curve"
      sub="ground link fixed at 5; vary crank, coupler and rocker lengths"
      animate={run}
      draw={draw}
      readout={`s+l=${(links[0] + links[3]).toFixed(1)}\\ \\ ${links[0] + links[3] <= links[1] + links[2] ? '\\le' : '>'}\\ \\ p+q=${(links[1] + links[2]).toFixed(1)}\\ \\Rightarrow\\ \\text{${grashof ? 'Grashof' : 'non-Grashof'}}`}
      controls={
        <>
          <Btn on={run} onClick={() => setRun(!run)}>
            {run ? '⏸ Pause' : '▶ Run'}
          </Btn>
          <Slider
            label="a"
            value={a}
            min={0.5}
            max={6}
            step={0.1}
            unit=""
            name="crank length"
            def="The input link, hinged to the ground at the left."
            onChange={setA}
          />
          <Slider
            label="b"
            value={b}
            min={1}
            max={8}
            step={0.1}
            unit=""
            name="coupler length"
            def="The floating link joining crank and rocker."
            onChange={setB}
          />
          <Slider
            label="c"
            value={c}
            min={1}
            max={8}
            step={0.1}
            unit=""
            name="rocker length"
            def="The output link, hinged to the ground at the right."
            onChange={setC}
          />
          <Slider
            label="θ"
            value={th0}
            min={0}
            max={360}
            step={2}
            unit="°"
            name="crank angle"
            def="Crank angle (used when paused)."
            onChange={setTh}
          />
          <Note>
            Grashof: shortest + longest ≤ sum of the other two ⇒ some link can make a full turn. Which one
            depends on which link is shortest. Try a=2, b=5, c=4 for a crank–rocker; set a=b=c=2 and the crank
            can no longer turn fully (it locks); a=6, b=6.5, c=6 makes the ground the shortest link, giving a
            double-crank.
          </Note>
        </>
      }
    />
  )
}
