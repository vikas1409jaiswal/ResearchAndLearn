import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { Kp, alpha, gibbs, moleFractionNO2 } from '../lib/equilibrium.ts'

export default function L17Equilibrium() {
  const [v, set] = useVals({ T: 320, P: 1, x: 0.7 })
  const K = Kp(v.T),
    best = alpha(v.T, v.P)
  const xs = lin(0.001, 0.999, 160),
    ys = xs.map((a) => gibbs(a, v.T, v.P))

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const low = Math.min(...ys, 0),
      high = Math.max(...ys, 0),
      room = (high - low) * 0.1 + 0.05
    const box = plotBox(
      g,
      { x: 56, y: 24, w: W - 76, h: H - 100 },
      [{ x: xs, y: ys, color: C.blue, label: 'G / RT' }],
      { xlabel: 'share of N₂O₄ that has split', xr: [0, 1], yr: [low - room, high + room] },
    )
    for (const [a, color, name] of [
      [best, C.green, 'equilibrium'],
      [v.x, C.orange, 'now'],
    ] as const) {
      g.fillStyle = color
      g.beginPath()
      g.arc(box.X(a), box.Y(gibbs(a, v.T, v.P)), 6, 0, 7)
      g.fill()
      text(g, name, box.X(a), box.Y(gibbs(a, v.T, v.P)) - 10, color, 12, 'center')
    }
    const y = moleFractionNO2(v.x),
      bw = W - 96
    g.fillStyle = C.blue
    g.fillRect(48, H - 34, bw * (1 - y), 10)
    g.fillStyle = C.orange
    g.fillRect(48 + bw * (1 - y), H - 34, bw * y, 10)
    text(g, `N₂O₄ ${((1 - y) * 100).toFixed(0)} %`, 48, H - 12, C.blue, 11)
    text(g, `NO₂ ${(y * 100).toFixed(0)} %`, 48 + bw, H - 12, C.orange, 11, 'right')
  }

  const way = Math.abs(v.x - best) < 0.01 ? 'at equilibrium' : v.x < best ? 'splits further' : 'recombines'
  return (
    <Lab2D
      title="Chemical equilibrium: N₂O₄ ⇌ 2 NO₂"
      sub="the Gibbs function against the extent of reaction has one minimum"
      draw={draw}
      readout={`K_p=${fmt(K, 3)}\\quad \\alpha_{eq}=${fmt(best, 3)}\\quad y_{NO_2,eq}=${fmt(moleFractionNO2(best), 3)}\\quad \\text{from here the mixture ${way}}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="x"
            label="\alpha"
            name="extent of reaction"
            def="Share of the N₂O₄ put in that has split into NO₂."
            min={0.01}
            max={0.99}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="T"
            label="T"
            name="temperature"
            def="Temperature of the mixture."
            min={250}
            max={450}
            step={1}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="total pressure"
            def="Total pressure of the mixture."
            min={0.05}
            max={10}
            step={0.05}
            unit=" atm"
          />
          <Note>
            G is counted from pure N₂O₄ at 1 atm. A reaction can only lower G at fixed T and p, so it runs
            downhill from either side. Heat favours NO₂ (the reaction is endothermic); pressure favours N₂O₄
            (fewer moles).
          </Note>
        </>
      }
    />
  )
}
