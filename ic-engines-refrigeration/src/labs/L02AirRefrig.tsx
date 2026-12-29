import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const cp = 1.005,
  Rg = 0.287,
  gam = 1.4,
  ex = (gam - 1) / gam
export default function L02AirRefrig() {
  const [rp, setRp] = useState(4),
    [T1c, setT1] = useState(-10),
    [T3c, setT3] = useState(30),
    [ec, setEc] = useState(0.85),
    [et, setEt] = useState(0.88)
  const T1 = T1c + 273.15,
    T3 = T3c + 273.15
  const T2s = T1 * Math.pow(rp, ex),
    T2 = T1 + (T2s - T1) / ec
  const T4s = T3 / Math.pow(rp, ex),
    T4 = T3 - et * (T3 - T4s)
  const qL = cp * (T1 - T4),
    wc = cp * (T2 - T1),
    wt = cp * (T3 - T4),
    wnet = wc - wt
  const cop = qL > 0 ? qL / wnet : 0
  const copId = 1 / (Math.pow(rp, ex) - 1),
    copCarnot = T1 / (T3 - T1)
  // entropy relative to state 1 (low pressure P1 = 1): s = cp ln(T/T1) - R ln(P/P1)
  const s = (T: number, P: number) => cp * Math.log(T / T1) - Rg * Math.log(P)
  const isobar = (P: number, Ta: number, Tb: number) => {
    const xs: number[] = [],
      ys: number[] = []
    for (let i = 0; i <= 30; i++) {
      const T = Ta + ((Tb - Ta) * i) / 30
      xs.push(s(T, P))
      ys.push(T)
    }
    return { x: xs, y: ys }
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const lo = isobar(1, T4 - 15, T1 + 15),
      hi = isobar(rp, T1 + 5, T2 + 15)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 30, w: Math.max(240, w - 70 - 250), h: h - 100 },
      [
        { x: lo.x, y: lo.y, color: '#3a4a6b', label: '' },
        { x: hi.x, y: hi.y, color: '#3a4a6b', label: '' },
        {
          x: [s(T1, 1), s(T2, rp), s(T3, rp), s(T4, 1), s(T1, 1)],
          y: [T1, T2, T3, T4, T1],
          color: C.cyan,
          label: 'cycle 1-2-3-4',
        },
      ],
      {
        yr: [Math.min(T4, T1) - 30, T2 + 30],
        xr: [-0.2 - Math.log(rp) * Rg, Math.log(T2 / T1) * cp + 0.1],
        xlabel: 's (kJ/kg·K) — relative',
        ylabel: 'T (K)',
      },
    )
    ;(
      [
        ['1', T1, 1],
        ['2', T2, rp],
        ['3', T3, rp],
        ['4', T4, 1],
      ] as const
    ).forEach(([n, T, P]) => {
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(X(s(T, P)), Y(T), 5, 0, 7)
      g.fill()
      text(g, n, X(s(T, P)) + 8, Y(T) - 6, '#fff', 13)
    })
    const tx = 70 + Math.max(240, w - 70 - 250) + 28
    text(g, 'compressor 1→2 (work in)', tx, 60, C.orange, 12)
    text(g, 'after-cooler 2→3 (heat out)', tx, 84, C.red, 12)
    text(g, 'expander 3→4 (work out)', tx, 108, C.green, 12)
    text(g, 'cold space 4→1 (cooling)', tx, 132, C.blue, 12)
    const rows: [string, number][] = [
      ['T₂', T2],
      ['T₄', T4],
    ]
    rows.forEach(([n, v], i) => text(g, `${n} = ${(v - 273.15).toFixed(0)} °C`, tx, 175 + i * 24, C.text, 13))
    text(
      g,
      qL > 0 ? `COP actual ${cop.toFixed(2)}` : 'T₄ ≥ T₁ → no refrigeration effect',
      tx,
      240,
      qL > 0 ? C.green : C.red,
      15,
    )
    text(g, `COP ideal ${copId.toFixed(2)}   Carnot limit ${copCarnot.toFixed(2)}`, tx, 266, C.axis, 13)
  }
  return (
    <Lab2D
      title="Air-refrigeration (reversed Brayton) cycle"
      sub="the aircraft-cooling cycle: compress, cool, expand to below cold-space temperature"
      draw={draw}
      readout={`COP_{ideal}=\\frac{1}{r_p^{(\\gamma-1)/\\gamma}-1}=${copId.toFixed(2)}\\quad q_L=c_p(T_1-T_4)=${qL.toFixed(1)}\\text{ kJ/kg}\\quad w_{net}=${wnet.toFixed(1)}\\text{ kJ/kg}\\quad COP=${cop.toFixed(2)}`}
      controls={
        <>
          <Slider
            label="r_p"
            value={rp}
            min={1.5}
            max={10}
            step={0.25}
            unit=""
            name="pressure ratio"
            def="High-side over low-side pressure."
            onChange={setRp}
          />
          <Slider
            label="T_1"
            value={T1c}
            min={-40}
            max={10}
            step={1}
            unit=" °C"
            name="cold-space temperature"
            def="Air temperature entering the compressor (leaving the cold space)."
            onChange={setT1}
          />
          <Slider
            label="T_3"
            value={T3c}
            min={15}
            max={50}
            step={1}
            unit=" °C"
            name="after-cooler outlet temperature"
            def="Temperature of the air after rejecting heat to ambient."
            onChange={setT3}
          />
          <Slider
            label="η_c"
            value={ec}
            min={0.6}
            max={1}
            step={0.01}
            unit=""
            name="compressor efficiency"
            def="Isentropic efficiency of the compressor."
            onChange={setEc}
          />
          <Slider
            label="η_t"
            value={et}
            min={0.6}
            max={1}
            step={0.01}
            unit=""
            name="turbine efficiency"
            def="Isentropic efficiency of the expander."
            onChange={setEt}
          />
          <Note>
            Unlike a vapour cycle, the air never condenses, so heat is not exchanged at constant temperature —
            the COP is well below Carnot and falls as the pressure ratio rises. Real inefficiencies (η &lt; 1)
            cut the refrigeration effect quickly; raise r_p too far and the cycle stops cooling.
          </Note>
        </>
      }
    />
  )
}
