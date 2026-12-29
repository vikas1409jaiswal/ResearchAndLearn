import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { useState } from 'react'

/** Amplifier as a two-port: input resistance Rin, open-circuit gain Avo, output resistance Ro. */
export default function L13Loading() {
  const [two, setTwo] = useState(false)
  const [v, set] = useVals({ Rs: 5, Rin: 20, Avo: 100, Ro: 2, RL: 10 })
  const k = (r: number, s: number) => r / (r + s)
  const g1 = k(v.Rin, v.Rs) * v.Avo * k(two ? v.Rin : v.RL, v.Ro)
  const g2 = k(v.Rin, v.Rs) * v.Avo * k(v.Rin, v.Ro) * v.Avo * k(v.RL, v.Ro)
  const G = two ? g2 : g1
  const ideal = two ? v.Avo * v.Avo : v.Avo
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const y = H / 2 - 20,
      bw = 120,
      bh = 70,
      x0 = 60
    const box = (x: number, lab: string) => {
      g.strokeStyle = C.blue
      g.lineWidth = 2
      g.strokeRect(x, y - bh / 2, bw, bh)
      text(g, lab, x + 10, y - 8, C.text, 12)
      text(g, `Rin=${v.Rin}k  Ro=${v.Ro}k`, x + 6, y + 14, C.axis, 11)
    }
    const res = (x: number, lab: string) => {
      g.strokeStyle = C.orange
      g.strokeRect(x, y - 10, 36, 20)
      text(g, lab, x + 2, y - 16, C.orange, 12)
    }
    res(x0, 'Rs')
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(x0 + 36, y)
    g.lineTo(x0 + 70, y)
    g.stroke()
    box(x0 + 70, 'A1 = Avo')
    let xe = x0 + 70 + bw
    if (two) {
      g.beginPath()
      g.moveTo(xe, y)
      g.lineTo(xe + 40, y)
      g.stroke()
      box(xe + 40, 'A2 = Avo')
      xe += 40 + bw
    }
    g.beginPath()
    g.moveTo(xe, y)
    g.lineTo(xe + 40, y)
    g.stroke()
    res(xe + 40, 'RL')
    const bars: [string, number, string][] = [
      ['ideal', ideal, C.axis],
      ['actual', Math.abs(G), C.green],
    ]
    const bx = 60,
      by = H - 120,
      bwm = W - 160
    bars.forEach(([lab, val, col], i) => {
      g.fillStyle = col
      g.fillRect(bx, by + i * 36, (Math.min(val, ideal) / ideal) * bwm, 22)
      text(g, `${lab}: ${val.toFixed(1)} V/V`, bx + 6, by + i * 36 + 16, '#fff', 12)
    })
  }
  return (
    <Lab2D
      title="Amplifier as a two-port: source and load loading"
      sub="G_v = [R_in/(R_in+R_s)] · A_vo · [R_L/(R_L+R_o)] — and what cascading does to it"
      draw={draw}
      readout={`G_v=\\dfrac{R_{in}}{R_{in}+R_s}A_{vo}\\dfrac{R_L}{R_L+R_o}=${fmt(G, 1)}\\ \\text{V/V}\\ (${fmt(20 * Math.log10(Math.abs(G)), 1)}\\ \\text{dB})\\quad \\text{ideal }A_{vo}${two ? '^2' : ''}=${fmt(ideal, 0)}\\quad \\text{loss}=${fmt(100 * (1 - Math.abs(G) / ideal), 0)}\\%`}
      controls={
        <>
          <Btn on={two} onClick={() => setTwo(!two)}>
            {two ? 'Two stages cascaded' : 'Single stage'}
          </Btn>
          <Slider
            label="R_s"
            name="source resistance"
            def="Resistance of the signal source."
            value={v.Rs}
            min={0.1}
            max={50}
            step={0.1}
            unit=" kΩ"
            onChange={(x) => set('Rs', x)}
          />
          <Slider
            label="R_{in}"
            name="input resistance"
            def="Input resistance of each amplifier stage."
            value={v.Rin}
            min={1}
            max={200}
            step={1}
            unit=" kΩ"
            onChange={(x) => set('Rin', x)}
          />
          <Slider
            label="A_{vo}"
            name="open-circuit voltage gain"
            def="Voltage gain with no load."
            value={v.Avo}
            min={5}
            max={500}
            step={5}
            unit=""
            onChange={(x) => set('Avo', x)}
          />
          <Slider
            label="R_o"
            name="output resistance"
            def="Output resistance of each stage."
            value={v.Ro}
            min={0.01}
            max={20}
            step={0.01}
            unit=" kΩ"
            onChange={(x) => set('Ro', x)}
          />
          <Slider
            label="R_L"
            name="load resistance"
            def="Load resistance at the final output."
            value={v.RL}
            min={0.1}
            max={100}
            step={0.1}
            unit=" kΩ"
            onChange={(x) => set('RL', x)}
          />
          <Note>
            Each interface is a voltage divider. A good voltage amplifier has high R_in (so it does not load
            the source) and low R_o (so the load does not load it). In a cascade the first stage’s output
            resistance is the source resistance for the second, and the second’s input resistance is the
            first’s load — gains do not simply multiply. A buffer (emitter/source follower: A_vo ≈ 1, high
            R_in, low R_o) is the fix between a weak source and a heavy load.
          </Note>
        </>
      }
    />
  )
}
