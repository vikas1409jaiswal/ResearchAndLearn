import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

// Approximate R-134a model (teaching accuracy ±5 %): Psat from a 3-point Clausius–Clapeyron fit, enthalpies from linear/Watson fits.
const fitC = (() => {
  const pts: [number, number][] = [
    [247.0, 101.3],
    [273.15, 292.8],
    [313.15, 1017],
  ]
  const M = pts.map(([T, P]) => [1, 1 / T, Math.log(T), Math.log(P)])
  for (let i = 0; i < 3; i++) {
    const p = M[i][i]
    for (let j = i; j < 4; j++) M[i][j] /= p
    for (let k = 0; k < 3; k++)
      if (k !== i) {
        const f = M[k][i]
        for (let j = i; j < 4; j++) M[k][j] -= f * M[i][j]
      }
  }
  return [M[0][3], M[1][3], M[2][3]]
})()
const Psat = (Tc: number) => Math.exp(fitC[0] + fitC[1] / (Tc + 273.15) + fitC[2] * Math.log(Tc + 273.15)) // kPa
const hf = (T: number) => 200 + 1.35 * T
const hfg = (T: number) => 198.6 * ((101.06 - T) / 101.06) ** 0.39
const hg = (T: number) => hf(T) + hfg(T)

export default function L06Refrigeration() {
  const [Te, setTe] = useState(-10),
    [Tc, setTc] = useState(40),
    [sh, setSh] = useState(5),
    [sc, setSc] = useState(3),
    [eta, setEta] = useState(0.8)
  const Pe = Psat(Te),
    Pc = Psat(Tc),
    T1 = Te + sh + 273.15
  const h1 = hg(Te) + 0.85 * sh
  const dhs = 0.72 * 0.85 * T1 * ((Pc / Pe) ** 0.0959 - 1),
    h2 = h1 + dhs / eta,
    h3 = hf(Tc) - 1.35 * sc,
    h4 = h3
  const qL = h1 - h4,
    w = h2 - h1,
    COP = qL / w,
    COPc = (Te + 273.15) / (Tc - Te),
    x4 = (h4 - hf(Te)) / hfg(Te)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const Ts = Array.from({ length: 70 }, (_, i) => -40 + (i * 138) / 69),
      liq = Ts.map(hf),
      vap = Ts.map(hg),
      ps = Ts.map(Psat)
    const { X, Y } = plotBox(
      g,
      { x: 66, y: 26, w: W - 90, h: H - 90 },
      [
        { x: liq, y: ps, color: C.cyan },
        { x: vap, y: ps, color: C.cyan },
      ],
      { logy: true, xr: [100, 520], yr: [50, 4500], xlabel: 'enthalpy h [kJ/kg]', ylabel: 'P [kPa]' },
    )
    const P: [number, number][] = [
      [h1, Pe],
      [h2, Pc],
      [hg(Tc), Pc],
      [hf(Tc), Pc],
      [h3, Pc],
      [h4, Pe],
      [h1, Pe],
    ]
    g.fillStyle = 'rgba(91,140,255,.18)'
    g.strokeStyle = C.blue
    g.lineWidth = 3
    g.beginPath()
    P.forEach(([h, p], i) => (i ? g.lineTo(X(h), Y(p)) : g.moveTo(X(h), Y(p))))
    g.fill()
    g.stroke()
    ;(
      [
        ['1', h1, Pe],
        ['2', h2, Pc],
        ['3', h3, Pc],
        ['4', h4, Pe],
      ] as [string, number, number][]
    ).forEach(([l, h, p]) => {
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(X(h), Y(p), 5, 0, 7)
      g.fill()
      text(g, l, X(h) + 8, Y(p) - 8, C.yellow, 14)
    })
    text(
      g,
      'compressor 1→2 · condenser 2→3 · expansion valve 3→4 (h const.) · evaporator 4→1',
      76,
      20,
      C.text,
      11,
    )
    text(g, `quality at evaporator inlet x₄ = ${x4.toFixed(2)}`, 76, H - 10, C.axis, 11)
  }
  return (
    <Lab2D
      title="Vapour-compression refrigeration cycle on the P–h diagram"
      sub="R-134a, approximate property model (±5 %)"
      draw={draw}
      readout={`q_L=h_1-h_4=${qL.toFixed(0)},\\ w=h_2-h_1=${w.toFixed(0)},\\ q_H=${(h2 - h3).toFixed(0)}\\ \\text{kJ/kg}\\qquad COP=\\dfrac{q_L}{w}=${COP.toFixed(2)}\\qquad COP_{Carnot}=\\dfrac{T_e}{T_c-T_e}=${COPc.toFixed(2)}\\ (\\text{${((COP / COPc) * 100).toFixed(0)}\\% of ideal})\\qquad P_e=${Pe.toFixed(0)},\\ P_c=${Pc.toFixed(0)}\\ \\text{kPa}`}
      controls={
        <>
          <Slider
            label="T_e"
            name="evaporating temperature"
            def="Refrigerant temperature in the evaporator: must be below the cold space. Lower Te lowers the pressure and the COP."
            value={Te}
            min={-35}
            max={10}
            step={1}
            unit=" °C"
            onChange={setTe}
          />
          <Slider
            label="T_c"
            name="condensing temperature"
            def="Refrigerant temperature in the condenser: must be above the ambient. Higher Tc increases the pressure ratio and compressor work."
            value={Tc}
            min={25}
            max={65}
            step={1}
            unit=" °C"
            onChange={setTc}
          />
          <Slider
            label="\Delta T_{sh}"
            name="superheat"
            def="Degrees the vapour leaves the evaporator above saturation. A few degrees protect the compressor from liquid."
            value={sh}
            min={0}
            max={20}
            step={1}
            unit=" K"
            onChange={setSh}
          />
          <Slider
            label="\Delta T_{sc}"
            name="subcooling"
            def="Degrees the liquid leaves the condenser below saturation. More subcooling lowers h3 and so raises the cooling per kg."
            value={sc}
            min={0}
            max={15}
            step={1}
            unit=" K"
            onChange={setSc}
          />
          <Slider
            label="\eta_c"
            name="compressor isentropic efficiency"
            def="Ratio of ideal to actual compressor work. Lower values push point 2 to higher enthalpy."
            value={eta}
            min={0.5}
            max={1}
            step={0.01}
            unit=""
            onChange={setEta}
          />
          <Note>
            Throttling is a constant-enthalpy (not isentropic) process, so cooling capacity per kg is q
            <sub>L</sub> = h₁ − h₄. Raise T<sub>c</sub> or lower T<sub>e</sub>: the cycle gets flatter and
            wider, the compressor does more work and the COP falls. Subcooling shifts 3 and 4 left and gains
            capacity for free.
          </Note>
        </>
      }
    />
  )
}
