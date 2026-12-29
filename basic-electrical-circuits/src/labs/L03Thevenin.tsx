import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { comp, dot, eng } from '@shared/circuit'
import { C, plotBox, text } from '@shared/draw'

/** Source Vs, R1 in series, R2 across the output, R3 in series with the output → Thevenin equivalent + load. */
export default function L03Thevenin() {
  const [Vs, setVs] = useState(24)
  const [R1, setR1] = useState(60)
  const [R2, setR2] = useState(120)
  const [R3, setR3] = useState(20)
  const [RL, setRL] = useState(50)
  const [eq, setEq] = useState(false)
  const Vth = (Vs * R2) / (R1 + R2),
    Rth = R3 + (R1 * R2) / (R1 + R2)
  const I = Vth / (Rth + RL),
    PL = I * I * RL,
    Pmax = (Vth * Vth) / (4 * Rth),
    eta = RL / (Rth + RL)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const top = 90,
      bot = H * 0.5,
      xl = 40
    if (!eq) {
      comp(g, 'V', xl, bot, xl, top, `${Vs} V`, C.orange, -1)
      comp(g, 'R', xl, top, xl + 100, top, `R₁ ${R1} Ω`, C.text, -1)
      comp(g, 'R', xl + 100, top, xl + 100, bot, `R₂ ${R2} Ω`, C.text, 1)
      comp(g, 'R', xl + 100, top, xl + 200, top, `R₃ ${R3} Ω`, C.text, -1)
      comp(g, 'R', xl + 200, top, xl + 200, bot, `R_L ${RL} Ω`, C.green, 1)
      comp(g, 'wire', xl, bot, xl + 200, bot)
      dot(g, xl + 100, top)
      dot(g, xl + 100, bot)
      text(g, 'original network', xl, top - 36, C.axis)
    } else {
      comp(g, 'V', xl, bot, xl, top, `V_th ${Vth.toFixed(2)} V`, C.orange, -1)
      comp(g, 'R', xl, top, xl + 110, top, `R_th ${Rth.toFixed(1)} Ω`, C.red, -1)
      comp(g, 'wire', xl + 110, top, xl + 200, top)
      comp(g, 'R', xl + 200, top, xl + 200, bot, `R_L ${RL} Ω`, C.green, 1)
      comp(g, 'wire', xl, bot, xl + 200, bot)
      text(g, 'Thevenin equivalent', xl, top - 36, C.axis)
    }
    text(
      g,
      `I_L = ${eng(I, 'A')}   V_L = ${(I * RL).toFixed(2)} V   P_L = ${PL.toFixed(2)} W`,
      xl,
      bot + 50,
      C.yellow,
      13,
    )
    const xs: number[] = [],
      ys: number[] = []
    for (let r = 1; r <= 4 * Rth; r += Rth / 40) {
      xs.push(r)
      ys.push((Vth / (Rth + r)) ** 2 * r)
    }
    const { X, Y } = plotBox(
      g,
      { x: Math.max(W * 0.55, 330), y: 30, w: W - Math.max(W * 0.55, 330) - 30, h: H * 0.5 },
      [{ x: xs, y: ys, color: C.orange }],
      { xlabel: 'load R_L (Ω)', ylabel: 'load power (W)' },
    )
    dot(g, X(Math.min(RL, 4 * Rth)), Y(PL), '#fff', 5)
    dot(g, X(Rth), Y(Pmax), C.red, 4)
    text(g, 'R_L = R_th', X(Rth) + 6, Y(Pmax) - 8, C.red, 11)
    // efficiency bar
    g.fillStyle = '#26324a'
    g.fillRect(60, H - 70, W - 120, 16)
    g.fillStyle = C.green
    g.fillRect(60, H - 70, (W - 120) * eta, 16)
    text(
      g,
      `efficiency η = R_L/(R_th+R_L) = ${(eta * 100).toFixed(0)}%   (max power transfer → η = 50%)`,
      60,
      H - 78,
      C.text,
      12,
    )
  }
  return (
    <Lab2D
      title="Thevenin equivalent & maximum power transfer"
      sub="replace any linear network seen from the load by V_th and R_th"
      draw={draw}
      readout={`V_{th}=V_s\\dfrac{R_2}{R_1+R_2}=${Vth.toFixed(2)}\\ \\text{V}\\quad R_{th}=R_3+R_1\\parallel R_2=${Rth.toFixed(1)}\\ \\Omega\\quad P_{max}=\\dfrac{V_{th}^2}{4R_{th}}=${Pmax.toFixed(2)}\\ \\text{W at }R_L=R_{th}`}
      controls={
        <>
          <Slider
            label="V_s"
            value={Vs}
            min={5}
            max={48}
            unit=" V"
            name="source"
            def="Battery voltage of the original network."
            onChange={setVs}
          />
          <Slider
            label="R_1"
            value={R1}
            min={10}
            max={200}
            step={5}
            unit=" Ω"
            name="R₁"
            def="Series resistor next to the source."
            onChange={setR1}
          />
          <Slider
            label="R_2"
            value={R2}
            min={10}
            max={300}
            step={5}
            unit=" Ω"
            name="R₂"
            def="Shunt resistor across the output terminals (before R₃)."
            onChange={setR2}
          />
          <Slider
            label="R_3"
            value={R3}
            min={0}
            max={100}
            step={5}
            unit=" Ω"
            name="R₃"
            def="Series resistor in the output path."
            onChange={setR3}
          />
          <Slider
            label="R_L"
            value={RL}
            min={1}
            max={300}
            unit=" Ω"
            name="load"
            def="Load resistance connected to the two output terminals."
            onChange={setRL}
          />
          <Btn on={eq} onClick={() => setEq(!eq)}>
            {eq ? 'Show original network' : 'Show Thevenin equivalent'}
          </Btn>
          <Note>
            V_th = open-circuit voltage; R_th = resistance seen with sources killed (voltage sources → short).
            The load current is identical in both pictures — flip the button and compare. Power to the load
            peaks when R_L = R_th (but only 50 % efficient).
          </Note>
        </>
      }
    />
  )
}
