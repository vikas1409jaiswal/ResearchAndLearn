import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

// cp(T) = a + bT + cT² + dT³ in kJ/kmol·K  (Çengel table A-2c polynomials)
const CP = {
  CO2: [22.26, 5.981e-2, -3.501e-5, 7.469e-9],
  H2O: [32.24, 0.1923e-2, 1.055e-5, -3.595e-9],
  N2: [28.9, -0.1571e-2, 0.8081e-5, -2.873e-9],
  O2: [25.48, 1.52e-2, -0.7155e-5, 1.312e-9],
} as const
const dH = (k: keyof typeof CP, T: number) => {
  const [a, b, c, d] = CP[k],
    f = (t: number) => a * t + (b * t * t) / 2 + (c * t ** 3) / 3 + (d * t ** 4) / 4
  return f(T) - f(298)
}
const FUELS = {
  CH4: { a: 1, b: 4, M: 16.04, LHV: 802300, name: 'methane CH₄' },
  C3H8: { a: 3, b: 8, M: 44.1, LHV: 2043000, name: 'propane C₃H₈' },
  C8H18: { a: 8, b: 18, M: 114.2, LHV: 5116000, name: 'octane C₈H₁₈ (vapour)' },
  H2: { a: 0, b: 2, M: 2.016, LHV: 241800, name: 'hydrogen H₂' },
} as const
type F = keyof typeof FUELS
function burn(f: F, phi: number, T0: number) {
  const { a, b, M, LHV } = FUELS[f],
    ox = a + b / 4,
    o2 = ox / phi,
    n2 = 3.76 * o2
  const prod = { CO2: a, H2O: b / 2, N2: n2, O2: o2 - ox } as Record<keyof typeof CP, number>
  const air = o2 * 4.76,
    reac = o2 * dH('O2', T0) + n2 * dH('N2', T0) // sensible enthalpy of preheated air (fuel at 298 K)
  const tot = (T: number) =>
    (Object.keys(prod) as (keyof typeof CP)[]).reduce((s, k) => s + prod[k] * dH(k, T), 0)
  let lo = 298,
    hi = 4500
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    tot(m) < LHV + reac ? (lo = m) : (hi = m)
  }
  const Tad = (lo + hi) / 2,
    N = Object.values(prod).reduce((s, x) => s + x, 0)
  return { Tad, prod, N, AFR: (air * 28.97) / M, air }
}
export default function L08Combustion() {
  const [f, setF] = useState<F>('CH4'),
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
      [{ x: ph, y: curve, color: C.orange }],
      {
        xr: [0.25, 1],
        yr: [298, 3200],
        xlabel: 'equivalence ratio φ (lean → stoichiometric)',
        ylabel: 'adiabatic flame T [K]',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(phi), Y(r.Tad), 6, 0, 7)
    g.fill()
    const bx = W * 0.64,
      bw = W - bx - 24,
      ks = Object.keys(r.prod) as (keyof typeof CP)[],
      col = { CO2: C.red, H2O: C.cyan, N2: C.axis, O2: C.green }
    text(g, 'products (mole fractions, dry+wet)', bx, 24, C.text, 12)
    ks.forEach((k, i) => {
      const x = r.prod[k] / r.N,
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
      readout={`C_aH_b+\\tfrac{(a+b/4)}{\\phi}(O_2+3.76N_2)\\to aCO_2+\\tfrac b2H_2O+\\ldots\\qquad AFR=${r.AFR.toFixed(1)}\\text{ kg/kg},\\ \\text{excess air}=${((1 / phi - 1) * 100).toFixed(0)}\\%\\qquad T_{ad}=${r.Tad.toFixed(0)}\\text{ K}`}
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
