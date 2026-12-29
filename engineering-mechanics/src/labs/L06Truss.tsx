import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

export default function L06Truss() {
  const [a, setA] = useState(0.5),
    [Hh, setHh] = useState(3),
    [P, setP] = useState(20),
    [Hf, setHf] = useState(5)
  const L = 6,
    cx = a * L // apex x position
  const ACl = Math.hypot(cx, Hh),
    BCl = Math.hypot(L - cx, Hh)
  // supports: A pin (0,0), B roller (L,0). Loads at C: P down, Hf to the right.
  const By = (P * cx + Hf * Hh) / L,
    Ay = P - By,
    Ax = -Hf
  // joint A: Ax + F_AC cx/ACl + F_AB = 0 ; Ay + F_AC Hh/ACl = 0   (tension positive)
  const F_AC = (-Ay * ACl) / Hh,
    F_AB = -Ax - F_AC * (cx / ACl)
  const F_BC = (-By * BCl) / Hh // joint B vertical: By + F_BC*Hh/BCl = 0
  const members: [string, number, [number, number], [number, number]][] = [
    ['AC', F_AC, [0, 0], [cx, Hh]],
    ['BC', F_BC, [L, 0], [cx, Hh]],
    ['AB', F_AB, [0, 0], [L, 0]],
  ]
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const sc = Math.min((w - 140) / L, (h - 140) / Math.max(Hh, 2)),
      ox = 70,
      oy = h - 70
    const T = ([x, y]: [number, number]): [number, number] => [ox + x * sc, oy - y * sc]
    for (const [n, F, p1, p2] of members) {
      const [x1, y1] = T(p1),
        [x2, y2] = T(p2),
        tens = F > 1e-6,
        comp = F < -1e-6
      g.strokeStyle = tens ? C.blue : comp ? C.red : C.axis
      g.lineWidth = 3 + Math.min(8, Math.abs(F) / 6)
      g.beginPath()
      g.moveTo(x1, y1)
      g.lineTo(x2, y2)
      g.stroke()
      text(
        g,
        `${n}: ${Math.abs(F).toFixed(1)} kN ${tens ? 'T' : comp ? 'C' : ''}`,
        (x1 + x2) / 2 + (n === 'BC' ? 16 : n === 'AB' ? -30 : -80),
        (y1 + y2) / 2 + (n === 'AB' ? 28 : 0),
        tens ? C.blue : comp ? C.red : C.axis,
        13,
      )
    }
    const [cxp, cyp] = T([cx, Hh])
    g.fillStyle = '#fff'
    for (const p of [T([0, 0]), T([L, 0]), [cxp, cyp] as [number, number]]) {
      g.beginPath()
      g.arc(p[0], p[1], 6, 0, 7)
      g.fill()
    }
    g.fillStyle = C.axis
    const [ax, ay] = T([0, 0]),
      [bx, by] = T([L, 0])
    g.beginPath()
    g.moveTo(ax, ay + 6)
    g.lineTo(ax - 12, ay + 24)
    g.lineTo(ax + 12, ay + 24)
    g.fill()
    g.beginPath()
    g.arc(bx, by + 14, 8, 0, 7)
    g.fill()
    const arrowTo = (x: number, y: number, dx: number, dy: number, col: string, lab: string) => {
      g.strokeStyle = col
      g.fillStyle = col
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(x - dx, y - dy)
      g.lineTo(x, y)
      g.stroke()
      g.beginPath()
      g.arc(x, y, 3, 0, 7)
      g.fill()
      text(g, lab, x - dx - 10, y - dy - 6, col, 13)
    }
    arrowTo(cxp, cyp - 2, 0, -46, C.orange, `P = ${P} kN`)
    arrowTo(cxp - 8, cyp, 50, 0, C.green, `H = ${Hf} kN`)
    text(
      g,
      `reactions: Ay = ${Ay.toFixed(1)}, By = ${By.toFixed(1)}, Ax = ${Ax.toFixed(1)} kN`,
      20,
      24,
      C.text,
      13,
    )
    text(g, 'blue = tension (T), red = compression (C)', 20, 44, C.axis, 12)
  }
  const chk = P - Ay - By
  return (
    <Lab2D
      title="Truss analysis — method of joints"
      sub="three-member truss, pin at A, roller at B, loads at the apex C"
      draw={draw}
      readout={`\\sum M_A=0\\Rightarrow B_y=${By.toFixed(1)}\\quad F_{AC}=${F_AC.toFixed(1)}\\quad F_{BC}=${F_BC.toFixed(1)}\\quad F_{AB}=${F_AB.toFixed(1)}\\text{ kN}\\quad (\\sum F_y\\text{ check}=${chk.toFixed(2)})`}
      controls={
        <>
          <Slider
            label="a"
            value={a}
            min={0.2}
            max={0.8}
            step={0.05}
            unit=""
            name="apex position"
            def="Horizontal position of the apex as a fraction of the 6 m span."
            onChange={setA}
          />
          <Slider
            label="h"
            value={Hh}
            min={1}
            max={6}
            step={0.5}
            unit=" m"
            name="truss height"
            def="Height of the apex above the supports."
            onChange={setHh}
          />
          <Slider
            label="P"
            value={P}
            min={0}
            max={60}
            step={1}
            unit=" kN"
            name="vertical load"
            def="Downward load at the apex."
            onChange={setP}
          />
          <Slider
            label="H"
            value={Hf}
            min={0}
            max={30}
            step={1}
            unit=" kN"
            name="horizontal load"
            def="Horizontal load at the apex (e.g. wind)."
            onChange={setHf}
          />
          <Note>
            Members carry only axial force: top chords push (compression), the bottom tie pulls (tension). A
            shallow truss (small h) multiplies the forces enormously because the inclined members have a small
            vertical component to carry the load — try h = 1.
          </Note>
        </>
      }
    />
  )
}
