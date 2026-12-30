import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { hLiquid, hVapour, pSat, refrigeration } from '../lib/r134a.ts'

export default function L06Refrigeration() {
  const [Te, setTe] = useState(-10),
    [Tc, setTc] = useState(40),
    [sh, setSh] = useState(5),
    [sc, setSc] = useState(3),
    [eta, setEta] = useState(0.8)
  const { Pe, Pc, h1, h2, h3, h4, qL, w, COP, carnot: COPc, x4 } = refrigeration(Te, Tc, sh, sc, eta)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const Ts = Array.from({ length: 70 }, (_, i) => -40 + (i * 138) / 69),
      liq = Ts.map(hLiquid),
      vap = Ts.map(hVapour),
      ps = Ts.map((T) => pSat(T) / 1000)
    const { X, Y } = plotBox(
      g,
      { x: 66, y: 26, w: W - 90, h: H - 90 },
      [
        { x: liq, y: ps, color: C.cyan },
        { x: vap, y: ps, color: C.cyan },
      ],
      { logy: true, xr: [100, 520], yr: [0.05, 4.5], xlabel: 'enthalpy h [kJ/kg]', ylabel: 'P [MPa]' },
    )
    const P: [number, number][] = [
      [h1, Pe],
      [h2, Pc],
      [hVapour(Tc), Pc],
      [hLiquid(Tc), Pc],
      [h3, Pc],
      [h4, Pe],
      [h1, Pe],
    ]
    g.fillStyle = 'rgba(91,140,255,.18)'
    g.strokeStyle = C.blue
    g.lineWidth = 3
    g.beginPath()
    P.forEach(([h, p], i) => (i ? g.lineTo(X(h), Y(p / 1000)) : g.moveTo(X(h), Y(p / 1000))))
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
      g.arc(X(h), Y(p / 1000), 5, 0, 7)
      g.fill()
      text(g, l, X(h) + 8, Y(p / 1000) - 8, C.yellow, 14)
    })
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
            Compressor 1→2, condenser 2→3, valve 3→4, evaporator 4→1. Throttling is a constant-enthalpy (not
            isentropic) process, so cooling capacity per kg is q<sub>L</sub> = h₁ − h₄. Raise T<sub>c</sub> or
            lower T<sub>e</sub>: the cycle gets flatter and wider, the compressor does more work and the COP
            falls. Subcooling shifts 3 and 4 left and gains capacity for free.
          </Note>
        </>
      }
    />
  )
}
