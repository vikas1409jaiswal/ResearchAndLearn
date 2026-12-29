import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L11Superposition() {
  const [v, set] = useVals({ V1: 12, I2: 1, R1: 4, R2: 6, RL: 6 })
  const g = 1 / v.R1 + 1 / v.R2 + 1 / v.RL,
    Req = 1 / g
  const va = (v.V1 / v.R1) * Req,
    vb = v.I2 * Req,
    vt = va + vb
  const draw = (gx: CanvasRenderingContext2D, W: number, H: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, H)
    const bars: [string, number, string][] = [
      ['V₁ alone (I₂ open)', va, C.orange],
      ['I₂ alone (V₁ shorted)', vb, C.green],
      ['total (sum)', vt, C.blue],
    ]
    const m = Math.max(1, ...bars.map((b) => Math.abs(b[1]))),
      x0 = 70,
      base = H - 70,
      hh = H - 130,
      bw = (W - 2 * x0) / 5
    gx.strokeStyle = C.axis
    gx.beginPath()
    gx.moveTo(x0 - 10, base)
    gx.lineTo(W - 20, base)
    gx.stroke()
    bars.forEach(([name, val, col], i) => {
      const x = x0 + (i * 1.6 + 0.3) * bw,
        h = (Math.abs(val) / m) * hh
      gx.fillStyle = col
      gx.fillRect(x, val >= 0 ? base - h : base, bw, h)
      text(gx, `${val.toFixed(2)} V`, x + 6, base - h - 8, C.text, 13)
      text(gx, name, x - 6, base + 22, C.text, 12)
    })
    text(gx, 'load voltage v_L at the common node', 20, 24, C.text, 13)
    text(
      gx,
      `source transform: V₁ in series with R₁  ⇔  I = V₁/R₁ = ${(v.V1 / v.R1).toFixed(2)} A in parallel with R₁`,
      20,
      46,
      C.cyan,
      12,
    )
  }
  return (
    <Lab2D
      title="Superposition and source transformation"
      sub="v_L = v_L(V₁ only) + v_L(I₂ only)"
      draw={draw}
      readout={`R_{eq}=R_1\\parallel R_2\\parallel R_L=${fmt(Req)}\\ \\Omega\\quad v_L=\\Big(\\tfrac{V_1}{R_1}+I_2\\Big)R_{eq}=${fmt(va)}+${fmt(vb)}=${fmt(vt)}\\ \\text{V}`}
      controls={
        <>
          <Slider
            label="V_1"
            name="voltage source"
            def="Voltage source in series with R₁ feeding the common node."
            value={v.V1}
            min={0}
            max={24}
            step={0.5}
            unit=" V"
            onChange={(x) => set('V1', x)}
          />
          <Slider
            label="I_2"
            name="current source"
            def="Current source injecting into the common node."
            value={v.I2}
            min={-3}
            max={3}
            step={0.1}
            unit=" A"
            onChange={(x) => set('I2', x)}
          />
          <Slider
            label="R_1"
            name="series resistor"
            def="Resistor in series with V₁."
            value={v.R1}
            min={1}
            max={20}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R1', x)}
          />
          <Slider
            label="R_2"
            name="shunt resistor"
            def="Resistor from the common node to ground."
            value={v.R2}
            min={1}
            max={20}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R2', x)}
          />
          <Slider
            label="R_L"
            name="load"
            def="Load resistor from the common node to ground."
            value={v.RL}
            min={1}
            max={20}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('RL', x)}
          />
          <Note>
            In a linear circuit each independent source acts separately: kill the others (voltage source →
            short, current source → open) and add the responses. Power is not superposable (it is quadratic).
            Source transformation turns V₁ + R₁ into I = V₁/R₁ in parallel with R₁, which makes the node
            equation obvious.
          </Note>
        </>
      }
    />
  )
}
