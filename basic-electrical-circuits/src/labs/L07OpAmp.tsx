import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L07OpAmp() {
  const [inv, setInv] = useState(true)
  const [Rin, setRin] = useState(10)
  const [Rf, setRf] = useState(50)
  const [A, setA] = useState(1)
  const [Vcc, setVcc] = useState(12)
  const gain = inv ? -Rf / Rin : 1 + Rf / Rin
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    // schematic (triangle)
    const x0 = 60,
      y0 = 105
    g.strokeStyle = C.text
    g.fillStyle = C.text
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(x0 + 150, y0 - 40)
    g.lineTo(x0 + 150, y0 + 40)
    g.lineTo(x0 + 250, y0)
    g.closePath()
    g.stroke()
    text(g, '−', x0 + 158, y0 - 14, C.text, 16)
    text(g, '+', x0 + 158, y0 + 24, C.text, 16)
    g.beginPath()
    g.moveTo(x0 + 250, y0)
    g.lineTo(x0 + 300, y0)
    g.stroke()
    text(g, 'Vout', x0 + 306, y0 + 4, C.orange)
    const inY = inv ? y0 - 20 : y0 + 20,
      gY = inv ? y0 + 20 : y0 - 20
    g.beginPath()
    g.moveTo(x0, inY)
    g.lineTo(x0 + 150, inY)
    g.stroke()
    text(g, 'Vin', x0 - 8, inY - 6, C.blue)
    text(g, `Rin ${Rin}k`, x0 + 40, inY - 8, C.text, 11)
    g.beginPath()
    g.moveTo(x0 + 150, gY)
    g.lineTo(x0 + 120, gY)
    g.lineTo(x0 + 120, gY + 14)
    g.moveTo(x0 + 110, gY + 14)
    g.lineTo(x0 + 130, gY + 14)
    g.stroke()
    text(g, inv ? 'ground' : '', x0 + 70, gY + 22, C.axis, 11)
    const fy = inv ? y0 - 62 : y0 - 62
    g.beginPath()
    g.moveTo(x0 + 300, y0)
    g.lineTo(x0 + 300, fy)
    g.lineTo(x0 + 120, fy)
    g.lineTo(x0 + 120, inv ? inY : y0 - 20 - 0)
    g.stroke()
    text(g, `Rf ${Rf}k`, x0 + 190, fy - 6, C.text, 11)
    text(g, inv ? 'inverting amplifier' : 'non-inverting amplifier', x0, y0 + 80, C.axis, 12)
    const xs: number[] = [],
      vi: number[] = [],
      vo: number[] = []
    for (let k = 0; k <= 200; k++) {
      const a = (k / 200) * 4 * Math.PI,
        v = A * Math.sin(a)
      xs.push(a)
      vi.push(v)
      vo.push(Math.max(-Vcc, Math.min(Vcc, gain * v)))
    }
    plotBox(
      g,
      { x: 70, y: 215, w: W - 110, h: H - 275 },
      [
        { x: xs, y: vi, color: C.blue, label: 'Vin' },
        { x: xs, y: vo, color: C.orange, label: 'Vout' },
        { x: [0, 4 * Math.PI], y: [Vcc, Vcc], color: C.red, dash: [4, 4] },
        { x: [0, 4 * Math.PI], y: [-Vcc, -Vcc], color: C.red, dash: [4, 4] },
      ],
      { yr: [-Vcc * 1.2, Vcc * 1.2], xr: [0, 4 * Math.PI], xlabel: 'time →  (red dashes = supply rails)' },
    )
  }
  return (
    <Lab2D
      title="Op-amp amplifiers (ideal, with supply clipping)"
      sub="virtual short: V₊ = V₋, no current into the inputs"
      draw={draw}
      readout={
        inv
          ? `A_v=-\\dfrac{R_f}{R_{in}}=${gain.toFixed(2)}\\qquad V_{out}=-\\dfrac{R_f}{R_{in}}V_{in}`
          : `A_v=1+\\dfrac{R_f}{R_{in}}=${gain.toFixed(2)}\\qquad V_{out}=\\left(1+\\dfrac{R_f}{R_{in}}\\right)V_{in}`
      }
      controls={
        <>
          <Btn on={inv} onClick={() => setInv(true)}>
            Inverting
          </Btn>
          <Btn on={!inv} onClick={() => setInv(false)}>
            Non-inverting
          </Btn>
          <Slider
            label="R_{in}"
            value={Rin}
            min={1}
            max={100}
            unit=" kΩ"
            name="input resistor"
            def="Resistor from the signal source to the inverting input (or from the inverting input to ground)."
            onChange={setRin}
          />
          <Slider
            label="R_f"
            value={Rf}
            min={1}
            max={200}
            unit=" kΩ"
            name="feedback resistor"
            def="Resistor from the output back to the inverting input. The gain depends only on Rf/Rin."
            onChange={setRf}
          />
          <Slider
            label="A"
            value={A}
            min={0.1}
            max={5}
            step={0.1}
            unit=" V"
            name="input amplitude"
            def="Peak value of the sinusoidal input."
            onChange={setA}
          />
          <Slider
            label="V_{cc}"
            value={Vcc}
            min={5}
            max={15}
            unit=" V"
            name="supply rail"
            def="Output cannot exceed ±Vcc; larger inputs are clipped."
            onChange={setVcc}
          />
          <Note>
            Negative feedback forces V₋ ≈ V₊ (the virtual short), so the gain is set by the resistors, not by
            the op-amp. Raise the gain or the input until the output flattens at the rails: that's saturation.
          </Note>
        </>
      }
    />
  )
}
