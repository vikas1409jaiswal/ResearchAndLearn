import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** N2O4 ⇌ 2 NO2.  Kp(T) from van't Hoff with ΔH° = 57.2 kJ/mol, Kp(298 K) = 0.148 atm. */
const Ru = 8.314e-3,
  dH = 57.2
const Kp = (T: number) => 0.148 * Math.exp((-dH / Ru) * (1 / T - 1 / 298.15))
const alpha = (T: number, P: number) => {
  const K = Kp(T)
  return Math.sqrt(K / (K + 4 * P))
}
export default function L17Equilibrium() {
  const [v, set] = useVals({ T: 320, P: 1 })
  const K = Kp(v.T),
    a = alpha(v.T, v.P),
    y = (2 * a) / (1 + a)
  const Ts = lin(250, 450, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 100, h: H - 80 },
      [0.1, 1, 10]
        .map((P, i) => ({
          x: Ts,
          y: Ts.map((T) => alpha(T, P)),
          color: [C.cyan, C.blue, C.purple][i],
          label: `P = ${P} atm`,
        }))
        .concat([{ x: Ts, y: Ts.map((T) => alpha(T, v.P)), color: C.orange, label: `P = ${v.P}` }]),
      { xlabel: 'temperature [K]', ylabel: 'degree of dissociation α', xr: [250, 450], yr: [0, 1] },
    )
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(v.T), Y(a), 6, 0, 7)
    g.fill()
    // composition bar
    const bx = 70,
      by = H - 20,
      bw = W - 140
    g.fillStyle = C.blue
    g.fillRect(bx, by - 18, bw * (1 - y), 10)
    g.fillStyle = C.orange
    g.fillRect(bx + bw * (1 - y), by - 18, bw * y, 10)
    text(g, `N₂O₄ ${((1 - y) * 100).toFixed(0)} %`, bx, by - 24, C.blue, 11)
    text(g, `NO₂ ${(y * 100).toFixed(0)} %`, bx + bw - 70, by - 24, C.orange, 11)
  }
  return (
    <Lab2D
      title="Chemical equilibrium: N₂O₄ ⇌ 2 NO₂"
      sub="equilibrium constant, Le Chatelier, van’t Hoff"
      draw={draw}
      readout={`K_p(T)=${fmt(K, 3)}\\ \\text{atm}\\quad \\alpha=\\sqrt{\\dfrac{K_p}{K_p+4P}}=${fmt(a, 3)}\\quad y_{NO_2}=${fmt(y, 3)}\\quad \\Delta G^\\circ=-RT\\ln K_p=${fmt(-Ru * v.T * Math.log(K), 2)}\\ \\text{kJ/mol (std. state 1 atm)}`}
      controls={
        <>
          <Slider
            label="T"
            name="temperature"
            def="Equilibrium temperature."
            value={v.T}
            min={250}
            max={450}
            step={1}
            unit=" K"
            onChange={(x) => set('T', x)}
          />
          <Slider
            label="P"
            name="total pressure"
            def="Total pressure of the mixture."
            value={v.P}
            min={0.05}
            max={10}
            step={0.05}
            unit=" atm"
            onChange={(x) => set('P', x)}
          />
          <Note>
            The reaction is endothermic, so K_p rises steeply with T (van’t Hoff: d ln K/dT = ΔH°/RT²) and
            more N₂O₄ dissociates. It produces more moles, so raising pressure pushes the equilibrium back
            toward N₂O₄ — Le Chatelier’s principle. At equilibrium the Gibbs function of the mixture is
            minimal; K_p = exp(−ΔG°/RT).
          </Note>
        </>
      }
    />
  )
}
