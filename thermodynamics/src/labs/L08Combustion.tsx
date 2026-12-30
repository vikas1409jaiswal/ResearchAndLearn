import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { burn, type Fuel, type Product } from '../lib/combustion.ts'

export default function L08Combustion() {
  const [f, setF] = useState<Fuel>('CH4'),
    [phi, setPhi] = useState(0.8),
    [T0, setT0] = useState(298)
  const r = burn(f, phi, T0)
  const ph = Array.from({ length: 36 }, (_, i) => 0.25 + (i * 0.75) / 35),
    curve = ph.map((p) => burn(f, p, T0).Tad),
    st = burn(f, 1, T0)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 62, y: 26, w: W * 0.52, h: H - 90 },
      [{ x: ph, y: curve.map((T) => T / 1000), color: C.orange }],
      {
        xr: [0.25, 1],
        yr: [0, 3.2],
        xlabel: 'equivalence ratio φ (lean → stoichiometric)',
        ylabel: 'adiabatic flame T [1000 K]',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(phi), Y(r.Tad / 1000), 6, 0, 7)
    g.fill()
    const bx = W * 0.64,
      bw = W - bx - 24,
      ks = Object.keys(r.products) as Product[],
      col = { CO2: C.red, H2O: C.cyan, N2: C.axis, O2: C.green }
    text(g, 'products (mole fractions)', bx, 24, C.text, 12)
    ks.forEach((k, i) => {
      const x = r.products[k] / r.moles,
        hh = x * (H - 130)
      g.fillStyle = col[k]
      g.fillRect(bx + 8 + i * (bw / 4), 36 + (H - 130) - hh, bw / 5, hh)
      text(g, k, bx + 8 + i * (bw / 4), H - 72, C.text, 11)
      text(g, (x * 100).toFixed(1) + '%', bx + 8 + i * (bw / 4), 32 + (H - 130) - hh, C.text, 10)
    })
    text(g, `stoichiometric Tad = ${st.Tad.toFixed(0)} K (no dissociation)`, 70, H - 10, C.axis, 11)
  }
  return (
    <Lab2D
      title="Combustion: air–fuel ratio and adiabatic flame temperature"
      sub="lean mixtures, complete combustion, variable cp"
      draw={draw}
      readout={`\\mathrm{AFR}=${r.afr.toFixed(1)}\\text{ kg/kg},\\ \\text{excess air}=${((1 / phi - 1) * 100).toFixed(0)}\\%\\qquad T_{ad}=${r.Tad.toFixed(0)}\\text{ K}`}
      controls={
        <>
          <Choice
            label="Fuel"
            value={f}
            options={[
              ['CH4', 'CH₄'],
              ['C3H8', 'C₃H₈'],
              ['C8H18', 'C₈H₁₈'],
              ['H2', 'H₂'],
            ]}
            onChange={setF}
          />
          <Slider
            label="\phi"
            name="equivalence ratio"
            def="Actual fuel/air ratio divided by the stoichiometric ratio. φ < 1 is lean (excess air), φ = 1 stoichiometric. Excess air = (1/φ − 1)."
            value={phi}
            min={0.25}
            max={1}
            step={0.01}
            unit=""
            onChange={setPhi}
          />
          <Slider
            label="T_0"
            name="reactant temperature"
            def="Preheat temperature of the air (fuel enters at 298 K). Preheating raises the flame temperature."
            value={T0}
            min={298}
            max={800}
            step={10}
            unit=" K"
            onChange={setT0}
          />
          <Note>
            The heat released by burning (the lower heating value) all goes into heating the products: the
            more excess air (leaner), the more nitrogen and oxygen there is to warm, so T<sub>ad</sub> falls —
            gas-turbine combustors run lean (φ≈0.3) to keep turbine inlet temperature near 1500 K. Real peak
            temperatures are lower than shown because CO₂ and H₂O dissociate near 2200 K.
          </Note>
        </>
      }
    />
  )
}
