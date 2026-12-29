import { useState } from 'react'
import { Btn, Note } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { arrow, C, text } from '@shared/draw'

// Mealy detector for the overlapping sequence "101": states S0 (none), S1 ("1"), S2 ("10")
const NEXT: Record<number, [number, number][]> = {
  0: [
    [0, 0],
    [1, 0],
  ],
  1: [
    [2, 0],
    [1, 0],
  ],
  2: [
    [0, 0],
    [1, 1],
  ],
} // NEXT[s][input] = [next, output]
const POS: [number, number][] = [
  [0.2, 0.7],
  [0.5, 0.15],
  [0.8, 0.7],
]
export default function L06Fsm() {
  const [s, setS] = useState(0)
  const [log, setLog] = useState<{ i: number; s: number; y: number }[]>([])
  const last = log[log.length - 1]
  const step = (i: number) => {
    const [n, y] = NEXT[s][i]
    setLog((l) => [...l, { i, s: n, y }].slice(-20))
    setS(n)
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const P = (k: number): [number, number] => [POS[k][0] * W, POS[k][1] * (H * 0.62) + 40],
      R = 34
    for (let from = 0; from < 3; from++)
      for (let i = 0; i < 2; i++) {
        const [to, y] = NEXT[from][i],
          [x0, y0] = P(from),
          [x1, y1] = P(to)
        const hot =
          last &&
          last.i === i &&
          s === to &&
          log.length &&
          (log.length < 2 ? from === 0 : log[log.length - 2].s === from)
        const col = hot ? C.yellow : '#5b6b8c'
        if (from === to) {
          g.strokeStyle = col
          g.lineWidth = 2
          g.beginPath()
          g.arc(x0, y0 - R - 12 + (i ? 10 : 0), 18, 0.8 * Math.PI, 2.2 * Math.PI)
          g.stroke()
          text(g, `${i}/${y}`, x0 + 22, y0 - R - 28, col, 12)
        } else {
          const dx = x1 - x0,
            dy = y1 - y0,
            L = Math.hypot(dx, dy),
            nx = -dy / L,
            ny = dx / L,
            off = i === 0 ? 10 : -10
          arrow(
            g,
            x0 + (dx / L) * R + nx * off,
            y0 + (dy / L) * R + ny * off,
            x1 - (dx / L) * R + nx * off,
            y1 - (dy / L) * R + ny * off,
            col,
            2,
            9,
          )
          text(
            g,
            `${i}/${y}`,
            (x0 + x1) / 2 + nx * (off * 2.4),
            (y0 + y1) / 2 + ny * (off * 2.4) + 4,
            col,
            12,
            'center',
          )
        }
      }
    for (let k = 0; k < 3; k++) {
      const [x, y] = P(k)
      g.fillStyle = k === s ? '#1e5d3a' : '#1b2740'
      g.strokeStyle = k === s ? C.green : C.axis
      g.lineWidth = 3
      g.beginPath()
      g.arc(x, y, R, 0, 7)
      g.fill()
      g.stroke()
      text(g, `S${k}`, x, y + 5, C.text, 16, 'center')
    }
    text(g, 'edges labelled input / output (Mealy)', 14, H - 70, C.axis, 12)
    text(g, 'input:  ' + log.map((l) => l.i).join(' '), 14, H - 40, C.blue, 15)
    text(g, 'output: ' + log.map((l) => l.y).join(' '), 14, H - 16, C.green, 15)
  }
  return (
    <Lab2D
      title="Finite-state machine — detecting 1 0 1"
      sub="overlapping sequence detector (Mealy)"
      draw={draw}
      readout={`\\text{state}=S_${s}\\qquad \\text{output }Y=1\\text{ only on the edge }S_2\\xrightarrow{1}S_1`}
      controls={
        <>
          <Btn onClick={() => step(0)}>Input 0</Btn>
          <Btn onClick={() => step(1)}>Input 1</Btn>
          <Btn
            onClick={() => {
              setS(0)
              setLog([])
            }}
          >
            Reset
          </Btn>
          <Note>
            S0 = nothing matched, S1 = seen "1", S2 = seen "10". The output goes high in the clock cycle in
            which the final 1 arrives. Because it's overlapping, the last 1 of "101" also counts as the first
            1 of the next match: feed 1 0 1 0 1 and get two detections.
          </Note>
          <Note>
            Implementation: 3 states need 2 flip-flops; next-state and output logic are found with K-maps (
            <LessonLink id="06" />
            ).
          </Note>
        </>
      }
    />
  )
}
