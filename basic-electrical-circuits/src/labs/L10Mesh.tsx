import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { C, arrow, text } from '@shared/draw'
import { comp } from '@shared/circuit'
import { fmt, useVals } from '@shared/vals'

export default function L10Mesh() {
  const [v, set] = useVals({ V1: 12, V2: 6, R1: 2, R2: 3, R3: 4 })
  // mesh currents (clockwise): (R1+R3) i1 − R3 i2 = V1 ;  −R3 i1 + (R2+R3) i2 = −V2
  const a = v.R1 + v.R3,
    b = -v.R3,
    c = -v.R3,
    d = v.R2 + v.R3,
    e1 = v.V1,
    e2 = -v.V2,
    det = a * d - b * c
  const i1 = (e1 * d - b * e2) / det,
    i2 = (a * e2 - c * e1) / det,
    i3 = i1 - i2,
    vm = v.R3 * i3
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const xl = W * 0.12,
      xm = W * 0.5,
      xr = W * 0.88,
      yt = H * 0.22,
      yb = H * 0.8
    comp(g, 'wire', xl, yt, xm - 50, yt)
    comp(g, 'R', xl + 60, yt, xm, yt, `R₁ ${v.R1} Ω`, C.text, -1)
    comp(g, 'wire', xm, yt, xm, yt)
    comp(g, 'V', xl, yb, xl, yt, `${v.V1} V`, C.orange, -1)
    comp(g, 'wire', xl, yb, xr, yb)
    comp(g, 'R', xm, yt, xm, yb, `R₃ ${v.R3} Ω`, C.text, 1)
    comp(g, 'R', xm, yt, xr - 60, yt, `R₂ ${v.R2} Ω`, C.text, -1)
    comp(g, 'wire', xr - 60, yt, xr, yt)
    comp(g, 'V', xr, yt, xr, yb, `${v.V2} V`, C.orange, 1)
    arrow(g, xl + 50, yt + 50, xm - 50, yt + 50, C.blue, 2, 9)
    text(g, `i₁ = ${fmt(i1)} A`, (xl + xm) / 2 - 35, yt + 72, C.blue, 13)
    arrow(g, xm + 50, yt + 50, xr - 50, yt + 50, C.green, 2, 9)
    text(g, `i₂ = ${fmt(i2)} A`, (xm + xr) / 2 - 35, yt + 72, C.green, 13)
    text(g, `current down R₃ = i₁ − i₂ = ${fmt(i3)} A`, xm - 90, yb + 28, C.text, 12)
  }
  return (
    <Lab2D
      title="Mesh analysis: two loops"
      sub="KVL around each mesh, solve for mesh currents"
      draw={draw}
      readout={`\\begin{bmatrix}R_1{+}R_3&-R_3\\\\-R_3&R_2{+}R_3\\end{bmatrix}\\begin{bmatrix}i_1\\\\i_2\\end{bmatrix}=\\begin{bmatrix}V_1\\\\-V_2\\end{bmatrix}\\Rightarrow i_1=${fmt(i1)},\\ i_2=${fmt(i2)}\\ \\text{A}\\quad v_{R_3}=${fmt(vm)}\\ \\text{V}`}
      controls={
        <>
          <Slider
            label="V_1"
            name="left source"
            def="Left battery voltage driving mesh 1."
            value={v.V1}
            min={0}
            max={24}
            step={0.5}
            unit=" V"
            onChange={(x) => set('V1', x)}
          />
          <Slider
            label="V_2"
            name="right source"
            def="Right battery voltage; it opposes the clockwise mesh current of mesh 2."
            value={v.V2}
            min={0}
            max={24}
            step={0.5}
            unit=" V"
            onChange={(x) => set('V2', x)}
          />
          <Slider
            label="R_1"
            name="left resistor"
            def="Resistance in mesh 1 only."
            value={v.R1}
            min={0.5}
            max={10}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R1', x)}
          />
          <Slider
            label="R_2"
            name="right resistor"
            def="Resistance in mesh 2 only."
            value={v.R2}
            min={0.5}
            max={10}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R2', x)}
          />
          <Slider
            label="R_3"
            name="shared resistor"
            def="Resistance shared by both meshes; carries i₁ − i₂."
            value={v.R3}
            min={0.5}
            max={10}
            step={0.5}
            unit=" Ω"
            onChange={(x) => set('R3', x)}
          />
          <Note>
            Mesh analysis writes one KVL equation per loop; a resistor shared by two meshes contributes its
            resistance to the diagonal (self) and the negative of it off the diagonal (mutual). Compare with
            nodal analysis (<LessonLink id="02" />
            ): meshes need as many equations as independent loops, nodes as many as independent nodes − 1.
          </Note>
        </>
      }
    />
  )
}
