import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

/** Voltage-divider-biased common-emitter amplifier. */
export default function L02Bjt() {
  const [R1, setR1] = useState(47),
    [R2, setR2] = useState(10),
    [Rc, setRc] = useState(2.2),
    [Re, setRe] = useState(1),
    [beta, setB] = useState(150),
    [vin, setVin] = useState(20)
  const Vcc = 12,
    VBE = 0.7
  const Vth = (Vcc * R2) / (R1 + R2),
    Rth = (R1 * R2) / (R1 + R2)
  let Ib = Math.max(0, (Vth - VBE) / (Rth + (beta + 1) * Re)),
    Ic = beta * Ib
  let Vce = Vcc - Ic * Rc - (Ic + Ib) * Re,
    region = 'active'
  if (Vce < 0.2) {
    region = 'saturation'
    Vce = 0.2
    Ic = (Vcc - Vce) / (Rc + Re)
  } else if (Ib <= 0) region = 'cutoff'
  const VT = 0.025,
    gm = Ic / 1000 / VT,
    rpi = beta / gm // infinite in cutoff: only the bias resistors are left
  const Av = -gm * (Rc * 1000),
    Rin = (Rth * 1000) / (1 + (Rth * 1000) / rpi)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const Icsat = Vcc / (Rc + Re)
    const pw = W * 0.5
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: pw, h: H - 80 },
      [{ x: [0, Vcc], y: [Icsat, 0], color: C.blue }],
      { xr: [0, Vcc], yr: [0, Icsat * 1.15], xlabel: 'Vce (V)', ylabel: 'Ic (mA)' },
    )
    const g2 = [0.2, 0.4, 0.6, 0.8, 1].map((f) => f)
    g.strokeStyle = '#3a4a6b'
    g2.forEach((f) => {
      g.beginPath()
      for (let v = 0; v <= Vcc; v += 0.2) {
        const i = f * Icsat * (1 - Math.exp(-v / 0.4))
        v ? g.lineTo(X(v), Y(i)) : g.moveTo(X(v), Y(i))
      }
      g.stroke()
    })
    g.fillStyle = region === 'active' ? C.green : C.red
    g.beginPath()
    g.arc(X(Vce), Y(Ic), 7, 0, 7)
    g.fill()
    text(
      g,
      `Q: ${Vce.toFixed(1)} V, ${Ic.toFixed(2)} mA (${region})`,
      X(Vce) + 10,
      Y(Ic) - 10,
      g.fillStyle as string,
      12,
    )
    // waveform
    const ts: number[] = [],
      vi: number[] = [],
      vo: number[] = []
    for (let k = 0; k <= 200; k++) {
      const x = (k / 200) * 4 * Math.PI,
        v = (vin / 1000) * Math.sin(x)
      ts.push(x / (2 * Math.PI))
      vi.push(v * 1000)
      let out = Vce + Av * v
      out = Math.max(0.2, Math.min(Vcc - 0.2 + 0, Vcc * 1 - 0.0, out))
      vo.push(out)
    }
    const clipped = vo.some((v) => v <= 0.2 || v >= Vcc - 0.2)
    plotBox(
      g,
      { x: 60 + pw + 50, y: 24, w: W - pw - 130, h: (H - 120) / 2 },
      [{ x: ts, y: vi, color: C.blue }],
      { ylabel: 'vin (mV)', yr: [-40, 40] },
    )
    plotBox(
      g,
      { x: 60 + pw + 50, y: 24 + (H - 120) / 2 + 40, w: W - pw - 130, h: (H - 120) / 2 },
      [{ x: ts, y: vo, color: C.orange }],
      { ylabel: 'vout (V)', xlabel: 'cycles', yr: [0, Vcc] },
    )
    if (clipped) text(g, 'output clipping!', W - 120, H - 60, C.red, 12, 'center')
  }
  return (
    <Lab2D
      title="BJT common-emitter amplifier — bias and gain"
      sub="Vcc = 12 V, voltage-divider bias, small-signal gain from gm = Ic/VT"
      draw={draw}
      readout={`I_C=${Ic.toFixed(2)}\\ \\text{mA}\\quad V_{CE}=${Vce.toFixed(2)}\\ \\text{V}\\quad g_m=${(gm * 1000).toFixed(0)}\\ \\text{mS}\\quad A_v\\approx-g_mR_C=${Av.toFixed(0)}\\quad R_{in}=${(Rin / 1000).toFixed(1)}\\ \\text{k}\\Omega`}
      controls={
        <>
          <Slider
            label="R_1"
            value={R1}
            min={10}
            max={100}
            step={1}
            unit=" kΩ"
            name="upper bias resistor"
            def="With R2 forms the divider that sets the base voltage."
            onChange={setR1}
          />
          <Slider
            label="R_2"
            value={R2}
            min={2}
            max={30}
            step={1}
            unit=" kΩ"
            name="lower bias resistor"
            def="Larger R2 raises the base voltage and collector current."
            onChange={setR2}
          />
          <Slider
            label="R_C"
            value={Rc}
            min={0.5}
            max={5}
            step={0.1}
            unit=" kΩ"
            name="collector resistor"
            def="Sets the DC load line slope and the voltage gain."
            onChange={setRc}
          />
          <Slider
            label="R_E"
            value={Re}
            min={0.1}
            max={3}
            step={0.1}
            unit=" kΩ"
            name="emitter resistor"
            def="Gives negative feedback that stabilises the bias against β variation."
            onChange={setRe}
          />
          <Slider
            label="\beta"
            value={beta}
            min={50}
            max={400}
            step={10}
            unit=""
            name="current gain"
            def="Varies widely from device to device; good bias design makes Ic insensitive to it."
            onChange={setB}
          />
          <Slider
            label="v_{in}"
            value={vin}
            min={1}
            max={40}
            step={1}
            unit=" mV"
            name="input amplitude"
            def="Peak amplitude of the small input signal."
            onChange={setVin}
          />
          <Note>
            Bias the Q-point near mid-load-line for maximum symmetric swing. Large inputs or a poorly placed Q
            cause clipping (distortion). The gain shown assumes RE is bypassed by a capacitor (otherwise it
            falls to about −RC/RE).
          </Note>
        </>
      }
    />
  )
}
