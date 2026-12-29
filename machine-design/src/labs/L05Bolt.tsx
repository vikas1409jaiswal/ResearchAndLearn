import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L05Bolt() {
  const [kr, setKr] = useState(3),
    [Fi, setFi] = useState(20),
    [P, setP] = useState(10)
  const kb = 1,
    km = kr // stiffness ratio km/kb; units cancel
  const Cj = kb / (kb + km)
  const Fb = Fi + Cj * P,
    Fm = Fi - (1 - Cj) * P
  const Psep = Fi / (1 - Cj)
  const sep = P >= Psep
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const Pmax = Math.max(40, Psep * 1.2, P * 1.1),
      xs: number[] = [],
      fb: number[] = [],
      fm: number[] = []
    for (let i = 0; i <= 100; i++) {
      const p = (Pmax * i) / 100
      xs.push(p)
      fb.push(p < Psep ? Fi + Cj * p : p)
      fm.push(Math.max(0, Fi - (1 - Cj) * p))
    }
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 30, w: w - 110, h: h - 110 },
      [
        { x: xs, y: fb, color: C.orange, label: 'bolt force F_b' },
        { x: xs, y: fm, color: C.cyan, label: 'clamping force F_m' },
        { x: [0, Pmax], y: [Fi, Fi], color: C.axis, dash: [4, 4], label: '' },
      ],
      {
        xr: [0, Pmax],
        yr: [0, Math.max(Fi * 2, Pmax) * 1.05],
        xlabel: 'external load P (kN)',
        ylabel: 'force (kN)',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(P), Y(sep ? P : Fb), 6, 0, 7)
    g.fill()
    g.beginPath()
    g.arc(X(P), Y(Fm), 6, 0, 7)
    g.fill()
    g.strokeStyle = C.red
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(Psep), Y(0))
    g.lineTo(X(Psep), Y(Fi * 2.5))
    g.stroke()
    g.setLineDash([])
    text(g, `joint separates at P = ${Psep.toFixed(1)} kN`, X(Psep) - 4, Y(0) - 8, C.red, 12, 'right')
    text(
      g,
      sep ? 'JOINT OPEN — the bolt carries all of P' : 'joint stays clamped',
      76,
      22,
      sep ? C.red : C.green,
      14,
    )
  }
  return (
    <Lab2D
      title="Bolted joint — preload and external load"
      sub="bolt and clamped members act as springs; the joint constant C splits the external load"
      draw={draw}
      readout={`C=\\frac{k_b}{k_b+k_m}=${Cj.toFixed(2)}\\quad F_b=F_i+CP=${Fb.toFixed(1)}\\text{ kN}\\quad F_m=F_i-(1-C)P=${Fm.toFixed(1)}\\text{ kN}\\quad P_{sep}=\\frac{F_i}{1-C}=${Psep.toFixed(1)}\\text{ kN}`}
      controls={
        <>
          <Slider
            label="k_m/k_b"
            value={kr}
            min={0.5}
            max={10}
            step={0.5}
            unit=""
            name="member-to-bolt stiffness ratio"
            def="How much stiffer the clamped plates are than the bolt. Large ratio means a small joint constant C."
            onChange={setKr}
          />
          <Slider
            label="F_i"
            value={Fi}
            min={5}
            max={40}
            step={1}
            unit=" kN"
            name="preload"
            def="Tension created in the bolt when it is tightened, before any external load."
            onChange={setFi}
          />
          <Slider
            label="P"
            value={P}
            min={0}
            max={60}
            step={1}
            unit=" kN"
            name="external load per bolt"
            def="Separating force the joint must resist, shared between the bolt and the members."
            onChange={setP}
          />
          <Note>
            Most of an external load goes into relieving the clamped members, not stretching the bolt (C is
            small when plates are stiff), so the bolt sees only a small stress swing — good for fatigue. A
            high preload keeps the joint closed until P reaches F_i/(1−C).
          </Note>
        </>
      }
    />
  )
}
