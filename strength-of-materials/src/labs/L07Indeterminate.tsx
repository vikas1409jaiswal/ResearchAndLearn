import { useState } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { barsBetweenWalls, sharedLoad } from '../lib/stress.ts'

const STEEL = { E: 200e3, alpha: 12e-6 },
  ALUMINIUM = { E: 70e3, alpha: 23e-6 },
  COPPER = { E: 110e3, alpha: 17e-6 }
const tidy = (x: number) => (Math.abs(x) < 1e-6 ? 0 : x)

export default function L07Indeterminate() {
  const [kind, setKind] = useState<'walls' | 'core'>('walls')
  const [v, set] = useVals({ P: 60, A1: 600, A2: 900, dT: 0, gap: 0 })
  const walls = barsBetweenWalls(
    [
      { L: 300, A: v.A1, ...STEEL },
      { L: 400, A: v.A2, ...ALUMINIUM },
    ],
    { P: v.P * 1000, dT: v.dT, gap: v.gap },
  )
  const shared = sharedLoad(
    { P: v.P * 1000, dT: v.dT, L: 400 },
    { A: v.A1, ...STEEL },
    { A: v.A2, ...COPPER },
  )
  const s1 = kind === 'walls' ? walls.s1 : shared.core / v.A1
  const s2 = kind === 'walls' ? walls.s2 : shared.tube / v.A2

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 50,
      full = W - 100,
      y = 70
    const wall = (x: number) => {
      g.fillStyle = C.axis
      g.fillRect(x - 6, y - 45, 12, 90)
    }
    if (kind === 'walls') {
      const x1 = x0 + (full * 3) / 7,
        end = x0 + full
      const h1 = 14 + v.A1 / 40,
        h2 = 14 + v.A2 / 40
      const short = walls.touching ? 0 : 24
      g.fillStyle = C.blue
      g.fillRect(x0, y - h1 / 2, x1 - x0, h1)
      g.fillStyle = C.cyan
      g.fillRect(x1, y - h2 / 2, end - x1 - short, h2)
      wall(x0 - 6)
      wall(end + 6)
      if (v.P !== 0) arrow(g, x1 - Math.sign(v.P) * 30, y - 34, x1 + Math.sign(v.P) * 30, y - 34, C.orange, 3)
      text(g, `steel 300 mm`, (x0 + x1) / 2, y + 62, C.text, 12, 'center')
      text(g, `aluminium 400 mm`, (x1 + end) / 2, y + 62, C.text, 12, 'center')
      text(g, `P = ${v.P} kN`, x1, y - 46, C.orange, 12, 'center')
      text(
        g,
        walls.touching ? 'both walls act' : 'gap still open',
        end,
        y - 56,
        walls.touching ? C.green : C.yellow,
        12,
        'right',
      )
    } else {
      g.fillStyle = C.orange
      g.fillRect(x0, y - 26, full, 52)
      g.fillStyle = C.blue
      g.fillRect(x0, y - 11, full, 22)
      wall(x0 - 6)
      wall(x0 + full + 6)
      text(
        g,
        'steel core (c) in a copper tube (t), rigid end plates, 400 mm',
        W / 2,
        y + 62,
        C.text,
        12,
        'center',
      )
      text(g, `P = ${v.P} kN`, W / 2, y - 46, C.orange, 12, 'center')
    }
    const base = y + 90 + (H - y - 110) / 2,
      sc = (H - y - 130) / 2 / Math.max(Math.abs(s1), Math.abs(s2), 50)
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(x0, base)
    g.lineTo(x0 + full, base)
    g.stroke()
    const bar = (x: number, s: number, color: string, name: string) => {
      g.fillStyle = color
      g.fillRect(x - 40, base - Math.max(s * sc, 0), 80, Math.abs(s * sc))
      text(g, `${name}: ${tidy(s).toFixed(1)} MPa`, x, s >= 0 ? base + 16 : base - 6, C.text, 12, 'center')
    }
    bar(x0 + full * 0.28, s1, C.blue, 'steel')
    bar(x0 + full * 0.72, s2, kind === 'walls' ? C.cyan : C.orange, kind === 'walls' ? 'aluminium' : 'copper')
  }
  return (
    <Lab2D
      title="Statically indeterminate bars"
      sub="equilibrium plus compatibility; tension positive"
      draw={draw}
      readout={
        kind === 'walls'
          ? `N_1=${fmt(tidy(walls.N1 / 1000), 1)},\\ N_2=${fmt(tidy(walls.N2 / 1000), 1)}\\ \\text{kN}\\quad \\sigma_1=${fmt(tidy(s1), 1)},\\ \\sigma_2=${fmt(tidy(s2), 1)}\\ \\text{MPa}\\quad u=${fmt(tidy(walls.u), 3)}\\ \\text{mm}`
          : `P_c=${fmt(tidy(shared.core / 1000), 1)},\\ P_t=${fmt(tidy(shared.tube / 1000), 1)}\\ \\text{kN}\\quad \\sigma_c=${fmt(tidy(s1), 1)},\\ \\sigma_t=${fmt(tidy(s2), 1)}\\ \\text{MPa}\\quad \\delta=${fmt(tidy(shared.delta), 3)}\\ \\text{mm}`
      }
      controls={
        <>
          <Choice
            label="Arrangement"
            value={kind}
            options={[
              ['walls', 'Bar between walls'],
              ['core', 'Core in a tube'],
            ]}
            onChange={setKind}
          />
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="load"
            def="Walls: force at the junction, towards the right. Core in tube: total tension on the end plates."
            min={-200}
            max={200}
            step={10}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="dT"
            label="\Delta T"
            name="temperature rise"
            def="Uniform change of temperature of both parts."
            min={-60}
            max={80}
            step={5}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="A1"
            label="A_1"
            name="steel area"
            def="Cross-section of the steel part."
            min={200}
            max={1500}
            step={50}
            unit=" mm²"
          />
          <Sl
            v={v}
            set={set}
            k="A2"
            label="A_2"
            name="second area"
            def="Cross-section of the aluminium bar or copper tube."
            min={200}
            max={1500}
            step={50}
            unit=" mm²"
          />
          <Sl
            v={v}
            set={set}
            k="gap"
            label="g"
            name="gap at the right wall"
            def="Bar between walls only: distance short of the right wall before loading. Zero means attached."
            min={0}
            max={0.5}
            step={0.01}
            unit=" mm"
          />
          <Note>
            Equilibrium alone gives one equation for two unknown forces. The second comes from the geometry:
            the total change of length is fixed by the walls, or both parts of the composite bar change length
            alike.
          </Note>
        </>
      }
    />
  )
}
