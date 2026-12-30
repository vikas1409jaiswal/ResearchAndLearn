import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { plant } from '../lib/second.ts'

export default function L21Exergy() {
  const [v, set] = useVals({ Tf: 2000, Th: 600, Tc: 320, T0: 298, eta: 0.85 })
  // The condenser cannot be colder than the surroundings
  const Tc = Math.max(v.Tc, v.T0)
  const p = plant(100, v.Tf, v.Th, Tc, v.T0, v.eta)
  const losses = [
    ['combustion', p.combustion],
    ['boiler heat transfer', p.transfer],
    ['turbines', p.turbine],
    ['condenser', p.condenser],
  ] as const

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    // The band starts as wide as the fuel's exergy and loses a strip at each step
    const full = H * 0.42,
      top = 56,
      left = 20,
      step = (W - 140) / 4
    let rest = 100,
      x = left
    text(g, 'fuel 100', left, top - 12, C.text, 12)
    losses.forEach(([name, loss], i) => {
      const before = (rest / 100) * full
      rest -= loss
      const after = (rest / 100) * full,
        next = x + step
      g.fillStyle = 'rgba(91,140,255,.55)'
      g.fillRect(x, top, step, after)
      // The lost strip turns downwards
      g.fillStyle = 'rgba(255,85,96,.7)'
      const bottom = H - 62 - (i % 2) * 34
      // The falling strip is narrowed where the steps are short, so that the strips stay apart
      const fall = Math.max(Math.min(before - after, step * 0.4), 1)
      g.beginPath()
      g.moveTo(x, top + after)
      g.lineTo(x, top + before)
      g.quadraticCurveTo(x + step * 0.5, top + before, x + step * 0.5, bottom)
      g.lineTo(x + step * 0.5 + fall, bottom)
      g.quadraticCurveTo(x + step * 0.5 + fall, top + after, next, top + after)
      g.closePath()
      g.fill()
      text(g, name, x + step * 0.55, bottom + 16, C.text, 11, 'center')
      text(g, loss.toFixed(1), x + step * 0.55, bottom + 30, C.red, 12, 'center')
      x = next
    })
    const out = (rest / 100) * full
    g.fillStyle = 'rgba(56,168,119,.85)'
    g.fillRect(x, top, W - x - 16, out)
    text(g, 'work', x + 6, top - 12, C.green, 12)
    text(g, p.work.toFixed(1), x + 6, top + out + 18, C.green, 13)
  }

  return (
    <Lab2D
      title="Where the exergy of a fuel goes"
      sub="a simple steam plant: 100 units of fuel exergy in, work and four losses out"
      draw={draw}
      readout={`w=${fmt(p.work, 1)}\\quad\\text{destroyed or rejected}=${fmt(100 - p.work, 1)}\\quad \\varepsilon=\\dfrac{w}{100}=${fmt(p.work, 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Tf"
            label="T_f"
            name="gas temperature"
            def="Temperature of the combustion gas that heats the boiler."
            min={1000}
            max={2400}
            step={50}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="Th"
            label="T_h"
            name="mean steam temperature"
            def="Mean temperature at which the water and steam receive heat."
            min={400}
            max={900}
            step={10}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="Tc"
            label="T_c"
            name="condenser temperature"
            def="Temperature at which the plant rejects heat, not below the surroundings."
            min={290}
            max={360}
            step={2}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="T0"
            label="T_0"
            name="temperature of the surroundings"
            def="The dead state against which exergy is measured."
            min={270}
            max={310}
            step={2}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="eta"
            label="\eta_t"
            name="share of the reversible work"
            def="Work of the real turbines and pumps over that of reversible ones."
            min={0.6}
            max={1}
            step={0.01}
            unit=""
          />
          <Note>
            The fuel's exergy is taken equal to its heating value. A first-law balance would blame the
            condenser; the exergy balance shows that the fire and the boiler destroy far more.
          </Note>
        </>
      }
    />
  )
}
