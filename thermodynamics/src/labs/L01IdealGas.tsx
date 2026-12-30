import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

type Proc = 'isothermal' | 'isobaric' | 'isochoric' | 'adiabatic' | 'polytropic'
const GAS = {
  air: ['Air', 1.4, 0.287],
  mono: ['Monatomic (He, Ar)', 1.667, 0.2077],
  co2: ['CO₂', 1.3, 0.1889],
} as const
type G = keyof typeof GAS
export default function L01IdealGas() {
  const [proc, setProc] = useState<Proc>('adiabatic')
  const [gas, setGas] = useState<G>('air')
  const [r, setR] = useState(0.4) // end parameter: volume ratio V2/V1 (or pressure ratio for isochoric)
  const [nPoly, setN] = useState(1.25)
  const [, gam, R] = GAS[gas]
  const m = 1,
    T1 = 400,
    P1 = 500,
    V1 = (m * R * T1) / P1 // kPa, m³
  const cv = R / (gam - 1)
  const rr = proc === 'isochoric' ? r : r
  let V2 = V1 * (proc === 'isochoric' ? 1 : rr),
    P2 = P1
  const n = proc === 'adiabatic' ? gam : proc === 'polytropic' ? nPoly : proc === 'isothermal' ? 1 : 0
  if (proc === 'isochoric') P2 = P1 * rr
  else if (proc !== 'isobaric') P2 = P1 * Math.pow(V1 / V2, n)
  const T2 = (P2 * V2) / (m * R)
  const W =
    proc === 'isochoric'
      ? 0
      : proc === 'isothermal'
        ? P1 * V1 * Math.log(V2 / V1)
        : proc === 'isobaric'
          ? P1 * (V2 - V1)
          : (P1 * V1 - P2 * V2) / ((proc === 'adiabatic' ? gam : nPoly) - 1)
  const dU = m * cv * (T2 - T1),
    Q = dU + W
  const draw = (g: CanvasRenderingContext2D, W_: number, H: number, t: number) => {
    // PV diagram
    const vmax = V1 * 5.2,
      ymax = Math.max(P1, P2) * 1.4
    const curve = (n_: number, color: string, dash?: number[]) => {
      const x: number[] = [],
        y: number[] = []
      for (let k = 0; k <= 60; k++) {
        const v = V1 * (0.18 + (k / 60) * 4.8)
        x.push(v)
        y.push(P1 * Math.pow(V1 / v, n_))
      }
      return { x, y, color, dash }
    }
    const pw = W_ - 270
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: pw, h: H - 80 },
      [
        curve(1, '#3a4a6b', [3, 3]),
        curve(gam, '#3a4a6b', [3, 3]),
        curve(proc === 'isobaric' || proc === 'isochoric' ? 1 : n, C.blue),
      ],
      { xr: [0, vmax], yr: [0, ymax], xlabel: 'V (m³)', ylabel: 'P (kPa)' },
    )
    // actual process path
    g.strokeStyle = C.orange
    g.lineWidth = 3
    g.fillStyle = 'rgba(255,179,71,.18)'
    g.beginPath()
    const pts: [number, number][] = []
    for (let k = 0; k <= 80; k++) {
      const f = k / 80
      let v: number, p: number
      if (proc === 'isochoric') {
        v = V1
        p = P1 + (P2 - P1) * f
      } else {
        v = V1 + (V2 - V1) * f
        p = proc === 'isobaric' ? P1 : P1 * Math.pow(V1 / v, n)
      }
      pts.push([X(v), Y(p)])
    }
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.stroke()
    if (proc !== 'isochoric') {
      g.beginPath()
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
      g.lineTo(X(V2), Y(0))
      g.lineTo(X(V1), Y(0))
      g.closePath()
      g.fill()
    }
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(V1), Y(P1), 5, 0, 7)
    g.fill()
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(V2), Y(P2), 5, 0, 7)
    g.fill()
    text(g, '1', X(V1) - 12, Y(P1) - 6, '#fff', 13)
    text(g, '2', X(V2) + 8, Y(P2) - 6, C.red, 13)
    text(g, 'dashed: isotherm (n=1) and adiabat (n=γ) through 1', 70, 44, C.axis, 11)
    // piston
    const px = W_ - 200,
      top = 40,
      h = 230,
      w = 110,
      f = (Math.sin(t * 1.4) + 1) / 2,
      v = V1 + (V2 - V1) * f,
      ph = (v / Math.max(V1, V2, V1 * 1.01)) * (h - 20)
    g.strokeStyle = C.text
    g.lineWidth = 3
    g.strokeRect(px, top, w, h)
    g.fillStyle = `hsl(${Math.max(0, 220 - ((P1 * Math.pow(V1 / v, n)) / ymax) * 220)},70%,40%)`
    if (proc === 'isochoric')
      g.fillRect(
        px + 2,
        top + h - (V1 / Math.max(V1, V2)) * (h - 20),
        w - 4,
        (V1 / Math.max(V1, V2)) * (h - 20),
      )
    else g.fillRect(px + 2, top + h - ph, w - 4, ph)
    g.fillStyle = '#8fa3c7'
    g.fillRect(px + 2, top + h - ph - 10, w - 4, 10)
    text(g, 'piston–cylinder, 1 kg', px + w / 2, top + h + 22, C.axis, 11, 'center')
  }
  const f2 = (x: number) => x.toFixed(1)
  return (
    <Lab2D
      title="Ideal-gas processes on the P–V diagram"
      sub="1 kg of gas starting at 500 kPa, 400 K — area under the curve = work"
      animate
      draw={draw}
      readout={`W=\\int P\\,dV=${f2(W)}\\ \\text{kJ}\\quad \\Delta U=mc_v\\Delta T=${f2(dU)}\\ \\text{kJ}\\quad Q=\\Delta U+W=${f2(Q)}\\ \\text{kJ}\\quad T_2=${f2(T2)}\\ \\text{K},\\ P_2=${f2(P2)}\\ \\text{kPa}`}
      controls={
        <>
          <Choice
            label="Process"
            value={proc}
            options={[
              ['isothermal', 'Isothermal (T const)'],
              ['isobaric', 'Isobaric (P const)'],
              ['isochoric', 'Isochoric (V const)'],
              ['adiabatic', 'Adiabatic (Q = 0)'],
              ['polytropic', 'Polytropic PVⁿ = C'],
            ]}
            onChange={(p) => {
              setProc(p)
              setR(p === 'isochoric' ? 0.5 : 0.4)
            }}
          />
          <Choice
            label="Gas"
            value={gas}
            options={(Object.keys(GAS) as G[]).map(
              (k) => [k, `${GAS[k][0]} (γ = ${GAS[k][1]})`] as [G, string],
            )}
            onChange={setGas}
          />
          <Slider
            label={proc === 'isochoric' ? '\\frac{P_2}{P_1}' : '\\frac{V_2}{V_1}'}
            value={r}
            min={proc === 'isochoric' ? 0.3 : 0.2}
            max={proc === 'isochoric' ? 3 : 4}
            step={0.05}
            unit=""
            name={proc === 'isochoric' ? 'pressure ratio' : 'volume ratio'}
            def={
              proc === 'isochoric'
                ? 'Final over initial pressure; the volume is fixed so no work is done.'
                : 'Final over initial volume: <1 compresses the gas (negative work), >1 expands it.'
            }
            onChange={setR}
          />
          {proc === 'polytropic' && (
            <Slider
              label="n"
              value={nPoly}
              min={0.5}
              max={2}
              step={0.05}
              unit=""
              name="polytropic index"
              def="n = 0 isobaric, 1 isothermal, γ adiabatic, ∞ isochoric."
              onChange={setN}
            />
          )}
          <Note>
            First law for the closed system: Q = ΔU + W. In an adiabatic compression all the work goes into
            internal energy — the gas heats up (diesel ignition!). Isothermal compression must <i>reject</i>{' '}
            heat equal to the work. The adiabat is steeper than the isotherm because the temperature changes
            too.
          </Note>
        </>
      }
    />
  )
}
