import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

export default function L05Fault() {
  const [Xs, setXs] = useState(0.1),
    [Xt, setXt] = useState(0.08),
    [Xl, setXl] = useState(0.3),
    [f, setF] = useState(0.5)
  const Sb = 100,
    Vb = 132 // MVA, kV base
  const Xtot = Xs + Xt + f * Xl,
    If = 1 / Xtot,
    MVA = If * Sb,
    kA = (If * Sb) / (Math.sqrt(3) * Vb)
  const VA = If * (Xt + f * Xl),
    VB = If * f * Xl
  const draw = (g: CanvasRenderingContext2D, w: number) => {
    const y = 90,
      x0 = 50,
      x1 = w - 60,
      nodes = [x0, x0 + (x1 - x0) * 0.3, x0 + (x1 - x0) * 0.6, x0 + (x1 - x0) * (0.6 + 0.4 * f)]
    g.strokeStyle = C.text
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(x0 + 28, y)
    g.lineTo(nodes[1], y)
    g.stroke()
    g.beginPath()
    g.moveTo(nodes[1], y)
    g.lineTo(nodes[3], y)
    g.stroke()
    g.strokeStyle = C.green
    g.beginPath()
    g.arc(x0 + 12, y, 16, 0, 7)
    g.stroke()
    text(g, 'G', x0 + 12, y + 5, C.green, 14, 'center')
    g.fillStyle = C.blue
    g.fillRect(nodes[1] - 6, y - 14, 12, 28)
    text(g, `Xs+Xt`, nodes[1], y + 40, C.axis, 11, 'center')
    text(g, `Xs=${Xs}`, x0 + 12, y - 28, C.axis, 11, 'center')
    text(g, `Xt=${Xt}`, nodes[1], y - 24, C.axis, 11, 'center')
    text(
      g,
      `${(f * Xl).toFixed(2)} pu line to fault`,
      (nodes[1] + nodes[3]) / 2,
      y - 14,
      C.axis,
      11,
      'center',
    )
    g.strokeStyle = C.red
    g.lineWidth = 3
    g.beginPath()
    g.moveTo(nodes[3], y)
    g.lineTo(nodes[3], y + 30)
    g.stroke()
    g.beginPath()
    g.moveTo(nodes[3] - 10, y + 30)
    g.lineTo(nodes[3] + 10, y + 30)
    g.moveTo(nodes[3] - 6, y + 36)
    g.lineTo(nodes[3] + 6, y + 36)
    g.stroke()
    text(g, '3-phase fault', nodes[3], y + 56, C.red, 12, 'center')
    // voltage profile bars (pu)
    const bars: [string, number, string][] = [
      ['E (source)', 1, C.green],
      ['bus A (HV side)', VA, C.blue],
      ['fault point', 0, C.red],
    ]
    void VB
    text(g, 'voltage during the fault (pu)', 50, 190, C.axis, 12)
    bars.forEach(([n, v, c], i) => {
      const by = 205 + i * 34
      g.fillStyle = c + '99'
      g.fillRect(150, by, (w - 260) * v, 24)
      text(g, n, 140, by + 17, C.text, 12, 'right')
      text(g, v.toFixed(2), 156 + (w - 260) * v, by + 17, '#fff', 12)
    })
    text(g, `I_f = 1 / ${Xtot.toFixed(3)} = ${If.toFixed(2)} pu`, 50, 330, C.orange, 15)
  }
  return (
    <Lab2D
      title="Symmetrical short-circuit — fault level"
      sub="source → transformer → line, with a three-phase fault along the line (100 MVA, 132 kV base)"
      draw={draw}
      readout={`I_f=\\frac{V_{pre}}{X_s+X_t+fX_l}=${If.toFixed(2)}\\text{ pu}=${kA.toFixed(2)}\\text{ kA}\\quad S_{sc}=${MVA.toFixed(0)}\\text{ MVA}\\quad V_A=${VA.toFixed(2)}\\text{ pu}`}
      controls={
        <>
          <Slider
            label="X_s"
            value={Xs}
            min={0.02}
            max={0.3}
            step={0.01}
            unit=" pu"
            name="source reactance"
            def="Thevenin reactance of the grid or generator, on the 100 MVA base."
            onChange={setXs}
          />
          <Slider
            label="X_t"
            value={Xt}
            min={0.02}
            max={0.2}
            step={0.01}
            unit=" pu"
            name="transformer reactance"
            def="Leakage reactance of the transformer."
            onChange={setXt}
          />
          <Slider
            label="X_l"
            value={Xl}
            min={0.05}
            max={0.6}
            step={0.05}
            unit=" pu"
            name="line reactance"
            def="Total reactance of the line out to the far end."
            onChange={setXl}
          />
          <Slider
            label="f"
            value={f}
            min={0}
            max={1}
            step={0.05}
            unit=""
            name="fault location"
            def="Fraction of the line length from the sending end to the fault."
            onChange={setF}
          />
          <Note>
            In per-unit the fault current is just 1/X_total — reactances add like series resistances. A fault
            close to the source (f→0) is the severest: breakers must be rated for that short-circuit MVA.
            Voltage at the fault point collapses to zero while the bus behind it sags in proportion to the
            reactance in front of the fault.
          </Note>
        </>
      }
    />
  )
}
