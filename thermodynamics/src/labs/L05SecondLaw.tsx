import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { approach, equalise } from '../lib/second.ts'

export default function L05SecondLaw() {
  const [v, set] = useVals({ mA: 2, TA: 600, mB: 3, TB: 300, T0: 300 })
  const c = 0.5 // kJ/(kg K), a metal
  const CA = v.mA * c,
    CB = v.mB * c,
    k = 0.2 // kW/K
  const end = equalise(CA, v.TA, CB, v.TB)
  const tmax = (4 * CA * CB) / (k * (CA + CB))
  const ts = lin(0, tmax, 80)
  const states = ts.map((t) => approach(CA, v.TA, CB, v.TB, k, t))
  const lost = v.T0 * end.Sgen

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h = (H - 130) / 2,
      lw = W * 0.58
    plotBox(
      g,
      { x: 52, y: 24, w: lw - 66, h },
      [
        { x: ts, y: states.map((s) => s.TA), color: C.red, label: 'T_A [K]' },
        { x: ts, y: states.map((s) => s.TB), color: C.blue, label: 'T_B' },
        { x: [0, tmax], y: [end.Tf, end.Tf], color: C.grid, dash: [4, 4] },
      ],
      {},
    )
    plotBox(
      g,
      { x: 52, y: 24 + h + 46, w: lw - 66, h },
      [{ x: ts, y: states.map((s) => s.Sgen), color: C.orange, label: 'S_gen [kJ/K]' }],
      { xlabel: 't [s]' },
    )
    const bx = lw + 8,
      bw = (W - bx - 10) / 2,
      bh = H - 110,
      most = Math.max(end.Wrev, lost, 1)
    ;(
      [
        [end.Wrev, C.green, 'reversible work'],
        [lost, C.red, 'T₀ S_gen'],
      ] as const
    ).forEach(([value, color, name], i) => {
      const tall = (value / most) * bh * 0.85,
        x = bx + i * bw
      g.fillStyle = color
      g.fillRect(x + bw * 0.2, 40 + bh - tall, bw * 0.6, tall)
      text(g, `${value.toFixed(0)} kJ`, x + bw / 2, 40 + bh - tall - 8, C.text, 12, 'center')
      text(g, name, x + bw / 2, 40 + bh + 18, C.text, 11, 'center')
    })
  }

  return (
    <Lab2D
      title="Entropy generation in heat transfer"
      sub="two metal bodies exchange heat until their temperatures are equal"
      draw={draw}
      readout={`T_f=${fmt(end.Tf, 0)}\\ \\text{K}\\quad \\Delta S_A=${fmt(end.dSA, 3)},\\ \\Delta S_B=${fmt(end.dSB, 3)},\\ S_{gen}=${fmt(end.Sgen, 3)}\\ \\text{kJ/K}\\quad T_0S_{gen}=${fmt(lost, 1)}\\ \\text{kJ}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="mA"
            label="m_A"
            name="mass of body A"
            def="Mass of body A, specific heat 0.5 kJ/(kg K)."
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="TA"
            label="T_A"
            name="temperature of A"
            def="Initial temperature of body A."
            min={310}
            max={1000}
            step={10}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="mB"
            label="m_B"
            name="mass of body B"
            def="Mass of body B."
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="TB"
            label="T_B"
            name="temperature of B"
            def="Initial temperature of body B."
            min={200}
            max={500}
            step={10}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="T0"
            label="T_0"
            name="temperature of the surroundings"
            def="The destroyed exergy is T₀ times the entropy generated."
            min={250}
            max={350}
            step={5}
            unit=" K"
          />
          <Note>
            The green bar is the work of a reversible engine run between the two bodies until they meet. They
            would end colder than after direct contact. The red bar is the exergy destroyed by direct contact;
            the two differ because the bodies left by contact are still warm and could still do some work.
          </Note>
        </>
      }
    />
  )
}
