import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

export default function L03Casting() {
  const [vol, setVol] = useState(500),
    [Dr, setDr] = useState(8),
    [B, setB] = useState(2)
  const cube = Math.cbrt(vol),
    sphere = Math.cbrt((3 * vol) / (4 * Math.PI)),
    cylD = Math.cbrt((4 * vol) / Math.PI),
    tp = 2,
    sp = Math.sqrt(vol / tp)
  // modulus M = V/A (cm); solidification time t = B M^2 (min)
  const shapes = [
    { n: 'Sphere', M: sphere / 3, c: C.cyan },
    { n: 'Cube', M: cube / 6, c: C.blue },
    { n: 'Cylinder (H=D)', M: cylD / 6, c: C.green },
    { n: 'Plate (2 cm thick)', M: (sp * sp * tp) / (2 * sp * sp + 4 * sp * tp), c: C.orange },
  ]
  // riser: cylinder H = 1.5D; its face against the casting does not lose heat
  const riser = {
    n: `Riser (H=1.5D, D=${Dr})`,
    M: (Math.PI * Dr * Dr * 1.5 * Dr) / 4 / (Math.PI * Dr * 1.5 * Dr + (Math.PI * Dr * Dr) / 4),
    c: C.red,
  }
  const all = [...shapes, riser]
  const t = (M: number) => B * M * M
  const tmax = Math.max(...all.map((s) => t(s.M))) * 1.15
  const cast = shapes[1],
    feeds = t(riser.M) >= 1.25 * t(cast.M)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const bx = 190,
      bw = w - bx - 60
    text(g, `All casting shapes have the same volume = ${vol} cm³`, 30, 28, C.axis, 13)
    all.forEach((s, i) => {
      const y = 60 + i * 56
      text(g, s.n, bx - 12, y + 20, C.text, 13, 'right')
      g.fillStyle = s.c + (s === riser ? 'cc' : '99')
      g.fillRect(bx, y, (t(s.M) / tmax) * bw, 32)
      text(g, `M = ${s.M.toFixed(2)} cm → t = ${t(s.M).toFixed(1)} min`, bx + 8, y + 21, '#fff', 12)
    })
    const lim = 1.25 * t(cast.M),
      yy = 60 + 1 * 56
    g.strokeStyle = C.yellow
    g.setLineDash([5, 4])
    g.beginPath()
    g.moveTo(bx + (lim / tmax) * bw, 50)
    g.lineTo(bx + (lim / tmax) * bw, 60 + 5 * 56 - 10)
    g.stroke()
    g.setLineDash([])
    text(g, '1.25 × cube casting time', bx + (lim / tmax) * bw + 6, 60 + 5 * 56 - 14, C.yellow, 12)
    void yy
    text(
      g,
      feeds
        ? '✔ riser freezes after the casting (feeds it)'
        : '✘ riser freezes too early — shrinkage cavity in the casting',
      30,
      h - 24,
      feeds ? C.green : C.red,
      14,
    )
  }
  return (
    <Lab2D
      title="Casting solidification — Chvorinov's rule"
      sub="shape governs freezing time through the modulus M = V/A; size the riser to outlast the casting"
      draw={draw}
      readout={`t=B\\left(\\frac{V}{A}\\right)^2\\quad B=${B}\\text{ min/cm}^2\\quad \\frac{t_{riser}}{t_{cube}}=${(t(riser.M) / t(cast.M)).toFixed(2)}\\ (\\text{need}\\ge1.25)`}
      controls={
        <>
          <Slider
            label="Vol"
            value={vol}
            min={100}
            max={2000}
            step={50}
            unit=" cm³"
            name="casting volume"
            def="The same volume is used for every shape so only the shape differs."
            onChange={setVol}
          />
          <Slider
            label="D_r"
            value={Dr}
            min={3}
            max={20}
            step={0.5}
            unit=" cm"
            name="riser diameter"
            def="Cylindrical riser with height 1.5 × diameter, attached to the cube casting."
            onChange={setDr}
          />
          <Slider
            label="B"
            value={B}
            min={1}
            max={4}
            step={0.25}
            unit=" min/cm²"
            name="mould constant"
            def="Depends on mould material and metal; larger means slower cooling (sand vs metal mould)."
            onChange={setB}
          />
          <Note>
            Compact shapes (sphere) have the smallest surface per volume, so the largest modulus and freeze
            last; thin plates freeze fastest. The riser's modulus must exceed the casting's (rule of thumb ≥
            1.2 × time) so liquid metal is still available to feed shrinkage.
          </Note>
        </>
      }
    />
  )
}
