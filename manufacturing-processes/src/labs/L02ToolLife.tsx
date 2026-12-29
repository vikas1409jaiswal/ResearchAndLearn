import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L02ToolLife() {
  const [n, setN] = useState(0.25),
    [Tc, setTc] = useState(2),
    [Ct, setCt] = useState(150),
    [Cm, setCm] = useState(10)
  const Cc = 300 // Taylor constant (m/min at T = 1 min)
  const Dm = 60,
    Lm = 200,
    f = 0.2,
    Th = 1 // mm, mm, mm/rev, min handling
  const life = (V: number) => Math.pow(Cc / V, 1 / n)
  const Tm = (V: number) => (Math.PI * Dm * Lm) / (1000 * f * V)
  const cost = (V: number) => Cm * Th + Cm * Tm(V) + (Tm(V) / life(V)) * (Cm * Tc + Ct)
  const Tcost = (1 / n - 1) * (Tc + Ct / Cm),
    Tprod = (1 / n - 1) * Tc
  const Vcost = Cc / Math.pow(Tcost, n),
    Vprod = Cc / Math.pow(Tprod, n)
  const Vs: number[] = [],
    Ts: number[] = [],
    Cs: number[] = []
  for (let V = 40; V <= 260; V += 4) {
    Vs.push(V)
    Ts.push(Math.min(life(V), 200))
    Cs.push(cost(V))
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const pw = (w - 190) / 2,
      box = (x: number) => ({ x, y: 30, w: pw, h: h - 100 })
    const { X, Y } = plotBox(g, box(70), [{ x: Vs, y: Ts, color: C.cyan, label: 'tool life T (min)' }], {
      xr: [40, 260],
      yr: [0, 200],
      xlabel: 'cutting speed V (m/min)',
      ylabel: 'tool life (min)',
    })
    void X
    void Y
    const { X: X2, Y: Y2 } = plotBox(
      g,
      box(120 + pw),
      [{ x: Vs, y: Cs, color: C.orange, label: 'cost per piece (₹)' }],
      {
        xr: [40, 260],
        yr: [0, cost(Vcost > 40 && Vcost < 260 ? Vcost : 100) * 2.2],
        xlabel: 'cutting speed V (m/min)',
        ylabel: 'cost per piece (₹)',
      },
    )
    const mark = (Vx: number, col: string, lab: string, yy: number) => {
      g.strokeStyle = col
      g.setLineDash([4, 4])
      g.beginPath()
      g.moveTo(X2(Vx), Y2(0))
      g.lineTo(X2(Vx), 30)
      g.stroke()
      g.setLineDash([])
      text(g, lab, X2(Vx) + 4, yy, col, 12)
    }
    if (Vcost > 40 && Vcost < 260) mark(Vcost, C.orange, `V_cost=${Vcost.toFixed(0)}`, 60)
    if (Vprod > 40 && Vprod < 260) mark(Vprod, C.green, `V_prod=${Vprod.toFixed(0)}`, 80)
  }
  return (
    <Lab2D
      title="Tool life and machining economics"
      sub="Taylor: V·Tⁿ = C — turning Ø60 × 200 mm, feed 0.2 mm/rev"
      draw={draw}
      readout={`VT^n=C=${Cc}\\quad T_{cost}=\\left(\\tfrac1n-1\\right)\\left(T_c+\\tfrac{C_t}{C_m}\\right)=${Tcost.toFixed(1)}\\text{ min}\\ \\Rightarrow V_{cost}=${Vcost.toFixed(0)}\\quad T_{prod}=${Tprod.toFixed(1)}\\text{ min}\\ \\Rightarrow V_{prod}=${Vprod.toFixed(0)}\\text{ m/min}`}
      controls={
        <>
          <Slider
            label="n"
            value={n}
            min={0.1}
            max={0.5}
            step={0.01}
            unit=""
            name="Taylor exponent"
            def="Typical values: 0.1–0.15 HSS, 0.2–0.4 carbide, 0.4–0.6 ceramic. Larger n means life is less sensitive to speed."
            onChange={setN}
          />
          <Slider
            label="T_c"
            value={Tc}
            min={0.5}
            max={10}
            step={0.5}
            unit=" min"
            name="tool-change time"
            def="Downtime to change or index the cutting edge."
            onChange={setTc}
          />
          <Slider
            label="C_t"
            value={Ct}
            min={20}
            max={500}
            step={10}
            unit=" ₹"
            name="cost per cutting edge"
            def="Tool cost per edge (including regrinding or insert price)."
            onChange={setCt}
          />
          <Slider
            label="C_m"
            value={Cm}
            min={2}
            max={30}
            step={1}
            unit=" ₹/min"
            name="machine + operator rate"
            def="Total machining cost rate."
            onChange={setCm}
          />
          <Note>
            Tool life collapses rapidly with speed (T ∝ V^(−1/n)). Going faster saves machining time but pays
            for it in tool changes. The cheapest speed is slower than the fastest-production speed — and
            costly tools or cheap machine time push it lower still.
          </Note>
        </>
      }
    />
  )
}
