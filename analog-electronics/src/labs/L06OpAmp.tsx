import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06OpAmp() {
  const [mode, setMode] = useState<'inv' | 'non'>('inv')
  const [v, set] = useVals({ R1: 10, R2: 100, A: 5, Vp: 1, Vsat: 12 })
  const A = 10 ** v.A,
    inv = mode === 'inv'
  const ideal = inv ? -v.R2 / v.R1 : 1 + v.R2 / v.R1,
    beta = inv ? v.R1 / (v.R1 + v.R2) : v.R1 / (v.R1 + v.R2)
  // inverting: Vo = -A·(β)(...)  closed-loop G = -(R2/R1)/(1+ 1/(Aβ)) ; non-inv: G = A/(1+Aβ)
  const G = inv ? ideal / (1 + 1 / (A * beta)) : A / (1 + A * beta)
  const err = ((G - ideal) / ideal) * 100
  const ts = lin(0, 2, 300),
    vin = ts.map((t) => v.Vp * Math.sin(2 * Math.PI * 2 * t)),
    vo = vin.map((x) => Math.max(-v.Vsat, Math.min(v.Vsat, G * x)))
  const clip = Math.abs(G) * v.Vp > v.Vsat
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 70, y: 24, w: W - 110, h: H - 80 },
      [
        { x: ts, y: vin, color: C.blue, label: 'v_in' },
        { x: ts, y: vo, color: C.orange, label: 'v_out' },
      ],
      { xlabel: 'time [ms]', ylabel: 'volts', xr: [0, 2], yr: [-v.Vsat * 1.1, v.Vsat * 1.1] },
    )
  }
  return (
    <Lab2D
      title={`Op-amp ${inv ? 'inverting' : 'non-inverting'} amplifier`}
      sub="ideal gain from resistors, error from finite open-loop gain, output clips at the rails"
      draw={draw}
      readout={`G_{ideal}=${inv ? '-\\dfrac{R_2}{R_1}' : '1+\\dfrac{R_2}{R_1}'}=${fmt(ideal, 2)}\\quad G_{actual}=${fmt(G, 3)}\\quad \\text{error}=${fmt(err, 3)}\\%\\quad \\beta=${fmt(beta, 3)}\\quad \\text{${clip ? 'output CLIPPED' : 'linear'}}`}
      controls={
        <>
          <Choice
            label="Amplifier configuration"
            value={mode}
            onChange={setMode}
            options={[
              ['inv', 'Inverting'],
              ['non', 'Non-inverting'],
            ]}
          />
          <Slider
            label="R_1"
            name="input resistor"
            def="Resistor from the input (inverting) or to ground (non-inverting)."
            value={v.R1}
            min={1}
            max={100}
            step={1}
            unit=" kΩ"
            onChange={(x) => set('R1', x)}
          />
          <Slider
            label="R_2"
            name="feedback resistor"
            def="Feedback resistor."
            value={v.R2}
            min={1}
            max={1000}
            step={1}
            unit=" kΩ"
            onChange={(x) => set('R2', x)}
          />
          <Slider
            label="\log A"
            name="open-loop gain (log10)"
            def="log10 of the open-loop gain A: 5 means 100,000."
            value={v.A}
            min={1}
            max={6}
            step={0.1}
            unit=""
            onChange={(x) => set('A', x)}
          />
          <Slider
            label="V_p"
            name="input amplitude"
            def="Peak input voltage."
            value={v.Vp}
            min={0.05}
            max={5}
            step={0.05}
            unit=" V"
            onChange={(x) => set('Vp', x)}
          />
          <Slider
            label="V_{sat}"
            name="supply rails"
            def="Saturation (rail) voltage of the output."
            value={v.Vsat}
            min={3}
            max={15}
            step={1}
            unit=" V"
            onChange={(x) => set('Vsat', x)}
          />
          <Note>
            With large open-loop gain the inverting input is a virtual ground (inverting) or follows the input
            (non-inverting), so the gain is set by the resistors alone: −R₂/R₁ or 1 + R₂/R₁. Finite A makes
            the actual gain G = G_ideal/(1 + 1/(Aβ)), where β is the feedback fraction. Drop A to about 10–100
            and see the error. Raise the input or the gain: the output flat-tops at the supply rails.
          </Note>
        </>
      }
    />
  )
}
