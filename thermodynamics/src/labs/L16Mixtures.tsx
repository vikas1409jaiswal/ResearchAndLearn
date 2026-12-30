import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { useState } from 'react'
import { fmt, lin, useVals } from '@shared/vals'

const GAS: Record<string, { n: string; M: number; cp: number }> = {
  O2: { n: 'O₂', M: 32, cp: 0.918 },
  N2: { n: 'N₂', M: 28.01, cp: 1.039 },
  CO2: { n: 'CO₂', M: 44.01, cp: 0.846 },
  H2: { n: 'H₂', M: 2.016, cp: 14.3 },
  He: { n: 'He', M: 4.003, cp: 5.19 },
}
const Ru = 8.314
const smix = (y: number) => (y <= 0 || y >= 1 ? 0 : -Ru * (y * Math.log(y) + (1 - y) * Math.log(1 - y)))
export default function L16Mixtures() {
  const [a, setA] = useState('O2'),
    [b, setB] = useState('N2')
  const [v, set] = useVals({ y: 0.21, p: 100 })
  const A = GAS[a],
    B = GAS[b],
    y = v.y
  const M = y * A.M + (1 - y) * B.M,
    mfA = (y * A.M) / M,
    cpm = mfA * A.cp + (1 - mfA) * B.cp,
    Rm = Ru / M
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ys = lin(0.001, 0.999, 120)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W * 0.56, h: H - 80 },
      [{ x: ys, y: ys.map(smix), color: C.green, label: 'ΔS_mix per mole' }],
      { xlabel: `mole fraction of ${A.n}`, ylabel: 'ΔS_mix [J/mol·K]', xr: [0, 1], yr: [0, 6.5] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(y), Y(smix(y)), 6, 0, 7)
    g.fill()
    const bx = 60 + W * 0.56 + 50,
      bw = W - bx - 30,
      bh = H - 160
    g.strokeStyle = C.axis
    g.strokeRect(bx, 50, bw, bh)
    g.fillStyle = 'rgba(91,140,255,.5)'
    g.fillRect(bx, 50 + bh * (1 - y), bw, bh * y)
    g.fillStyle = 'rgba(255,179,71,.5)'
    g.fillRect(bx, 50, bw, bh * (1 - y))
    text(g, `${A.n}  p = ${(y * v.p).toFixed(1)} kPa`, bx + 6, 50 + bh * (1 - y / 2), C.text, 12)
    text(g, `${B.n}  p = ${((1 - y) * v.p).toFixed(1)} kPa`, bx + 6, 50 + (bh * (1 - y)) / 2, C.text, 12)
    text(g, 'Dalton: p = Σ pᵢ = yᵢ p', bx, 40, C.text, 12)
  }
  return (
    <Lab2D
      title="Ideal-gas mixtures: Dalton, Amagat and mixing entropy"
      sub="partial pressures, mixture properties, ΔS of mixing"
      draw={draw}
      readout={`M_m=${fmt(M, 2)}\\ \\text{kg/kmol}\\quad R_m=${fmt(Rm, 3)}\\ \\text{kJ/kg·K}\\quad c_{p,m}=${fmt(cpm, 3)}\\quad \\Delta S_{mix}=${fmt(smix(y), 2)}\\ \\text{J/mol·K}`}
      controls={
        <>
          <Choice
            label="Gas A"
            value={a}
            onChange={setA}
            options={Object.entries(GAS).map(([k, g]) => [k, g.n] as [string, string])}
          />
          <Choice
            label="Gas B"
            value={b}
            onChange={setB}
            options={Object.entries(GAS).map(([k, g]) => [k, g.n] as [string, string])}
          />
          <Slider
            label="y_1"
            name="mole fraction of gas 1"
            def="Moles of the first gas divided by total moles."
            value={v.y}
            min={0.01}
            max={0.99}
            step={0.01}
            unit=""
            onChange={(x) => set('y', x)}
          />
          <Slider
            label="p"
            name="mixture pressure"
            def="Total pressure."
            value={v.p}
            min={20}
            max={500}
            step={10}
            unit=" kPa"
            onChange={(x) => set('p', x)}
          />
          <Note>
            In an ideal-gas mixture each gas behaves as if alone in the volume (Dalton): pᵢ = yᵢp. Mixture
            properties are mole-weighted for molar quantities (M_m = Σyᵢ Mᵢ) and mass-weighted for specific
            ones (c_p = Σmfᵢ c_pᵢ). Mixing two different gases at the same T and p is irreversible: entropy
            rises by −R Σ yᵢ ln yᵢ per mole, maximum at 50/50 (R ln 2 = 5.76 J/mol·K). Unmixing needs work ≥
            T₀ΔS.
          </Note>
        </>
      }
    />
  )
}
