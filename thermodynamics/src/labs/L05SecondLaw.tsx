import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L05SecondLaw() {
  const [mA, setMA] = useState(2),
    [TA, setTA] = useState(600),
    [mB, setMB] = useState(3),
    [TB, setTB] = useState(300),
    [T0, setT0] = useState(300)
  const c = 0.5 // kJ/kg·K (metal)
  const CA = mA * c,
    CB = mB * c,
    k = 0.2 // kW/K conductance
  const Tf = (CA * TA + CB * TB) / (CA + CB)
  const dSA = CA * Math.log(Tf / TA),
    dSB = CB * Math.log(Tf / TB),
    Sgen = dSA + dSB
  const Trev = Math.exp((CA * Math.log(TA) + CB * Math.log(TB)) / (CA + CB)) // reversible final T (ΔS_total = 0)
  const Wrev = CA * (TA - Trev) + CB * (TB - Trev)
  const tau = (CA * CB) / (k * (CA + CB)),
    tmax = 4 * tau
  const ts = Array.from({ length: 80 }, (_, i) => (i / 79) * tmax)
  const TAt = ts.map((t) => Tf + (TA - Tf) * Math.exp(-t / tau)),
    TBt = ts.map((t) => Tf + (TB - Tf) * Math.exp(-t / tau))
  const Sg = ts.map((_, i) => CA * Math.log(TAt[i] / TA) + CB * Math.log(TBt[i] / TB))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h2 = (H - 130) / 2,
      lw = W * 0.56
    plotBox(
      g,
      { x: 56, y: 24, w: lw - 70, h: h2 },
      [
        { x: ts, y: TAt, color: C.red, label: 'T_A' },
        { x: ts, y: TBt, color: C.blue, label: 'T_B' },
        { x: [0, tmax], y: [Tf, Tf], color: C.grid, dash: [4, 4] },
      ],
      { ylabel: 'T [K]' },
    )
    plotBox(
      g,
      { x: 56, y: 24 + h2 + 46, w: lw - 70, h: h2 },
      [{ x: ts, y: Sg, color: C.orange, label: 'S_gen [kJ/K]' }],
      { xlabel: 't [s]' },
    )
    // work bars
    const bx = lw + 40,
      bw = W - bx - 30,
      bh = H - 120,
      mx = Math.max(Wrev, T0 * Sgen, 1)
    const bar = (i: number, v: number, col: string, lab: string) => {
      const hh = (v / mx) * bh * 0.85
      g.fillStyle = col
      g.fillRect(bx + 10 + i * (bw / 2.2), 30 + bh - hh, bw / 3, hh)
      text(g, lab, bx + 6 + i * (bw / 2.2), 30 + bh + 16, C.text, 11)
      text(g, v.toFixed(0) + ' kJ', bx + 10 + i * (bw / 2.2), 30 + bh - hh - 6, C.text, 11)
    }
    bar(0, Wrev, C.green, 'W_max possible')
    bar(1, T0 * Sgen, C.red, 'lost  T₀·S_gen')
    text(g, 'work you could have extracted vs destroyed', bx, 18, C.text, 11)
  }
  return (
    <Lab2D
      title="Second law: entropy generation when two bodies equalise"
      sub="heat flows hot → cold; entropy is created, work potential is lost"
      draw={draw}
      readout={`T_f=\\dfrac{C_AT_A+C_BT_B}{C_A+C_B}=${Tf.toFixed(0)}\\text{ K}\\quad \\Delta S_A=${dSA.toFixed(3)},\\ \\Delta S_B=+${dSB.toFixed(3)}\\Rightarrow S_{gen}=${Sgen.toFixed(3)}\\ \\text{kJ/K}\\ (\\ge0)\\qquad W_{lost}=T_0S_{gen}=${(T0 * Sgen).toFixed(0)}\\text{ kJ},\\ \\ T_{f,rev}=${Trev.toFixed(0)}\\text{ K}`}
      controls={
        <>
          <Slider
            label="m_A"
            name="mass of hot body"
            def="Mass of body A (specific heat 0.5 kJ/kg·K)."
            value={mA}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={setMA}
          />
          <Slider
            label="T_A"
            name="hot temperature"
            def="Initial temperature of body A."
            value={TA}
            min={310}
            max={1000}
            step={10}
            unit=" K"
            onChange={setTA}
          />
          <Slider
            label="m_B"
            name="mass of cold body"
            def="Mass of body B."
            value={mB}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={setMB}
          />
          <Slider
            label="T_B"
            name="cold temperature"
            def="Initial temperature of body B."
            value={TB}
            min={200}
            max={500}
            step={10}
            unit=" K"
            onChange={setTB}
          />
          <Slider
            label="T_0"
            name="environment temperature"
            def="Temperature of the surroundings: the lost work (exergy destruction) equals T₀ times the entropy generated."
            value={T0}
            min={250}
            max={350}
            step={5}
            unit=" K"
            onChange={setT0}
          />
          <Note>
            Direct contact conserves energy but creates entropy: S<sub>gen</sub> grows from zero as the
            temperatures converge (bottom plot). A reversible engine between the bodies would extract W
            <sub>max</sub> and finish at a <i>lower</i> final temperature T<sub>f,rev</sub> with ΔS
            <sub>total</sub> = 0. Make T<sub>A</sub> ≈ T<sub>B</sub>: both bars vanish — transfers across
            small temperature differences are nearly reversible.
          </Note>
        </>
      }
    />
  )
}
