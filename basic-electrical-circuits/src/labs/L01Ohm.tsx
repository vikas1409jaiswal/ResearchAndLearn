import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { comp, dot, eng, engTex, flow } from '@shared/circuit'
import { C, text } from '@shared/draw'

type Topo = 'series' | 'parallel' | 'mixed'
export default function L01Ohm() {
  const [topo, setTopo] = useState<Topo>('mixed')
  const [V, setV] = useState(12)
  const [R1, setR1] = useState(100)
  const [R2, setR2] = useState(220)
  const [R3, setR3] = useState(330)
  const par = (a: number, b: number) => (a * b) / (a + b)
  let Req: number, I: number, vs: number[], is: number[]
  if (topo === 'series') {
    Req = R1 + R2 + R3
    I = V / Req
    is = [I, I, I]
    vs = [I * R1, I * R2, I * R3]
  } else if (topo === 'parallel') {
    Req = 1 / (1 / R1 + 1 / R2 + 1 / R3)
    I = V / Req
    vs = [V, V, V]
    is = [V / R1, V / R2, V / R3]
  } else {
    const Rp = par(R2, R3)
    Req = R1 + Rp
    I = V / Req
    const vp = I * Rp
    vs = [I * R1, vp, vp]
    is = [I, vp / R2, vp / R3]
  }
  const P = V * I
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const xl = 90,
      xr = Math.max(W - 90, 560),
      yt = 100,
      yb = H - 110
    const wire = (a: [number, number], b: [number, number]) => comp(g, 'wire', a[0], a[1], b[0], b[1])
    comp(g, 'V', xl, yb, xl, yt, `${V} V`, C.orange, -1)
    const loop: [number, number][] = []
    if (topo === 'series') {
      const xs = [xl + 40, xl + 190, xl + 340]
      wire([xl, yt], [xs[0], yt])
      comp(g, 'R', xs[0], yt, xs[0] + 130, yt, `R₁ ${R1} Ω`, C.text, -1)
      comp(g, 'R', xs[1], yt, xs[1] + 130, yt, `R₂ ${R2} Ω`, C.text, -1)
      comp(g, 'R', xs[2], yt, xs[2] + 130, yt, `R₃ ${R3} Ω`, C.text, -1)
      wire([xs[2] + 130, yt], [xr, yt])
      wire([xr, yt], [xr, yb])
      wire([xr, yb], [xl, yb])
      loop.push([xl, yb], [xl, yt], [xr, yt], [xr, yb], [xl, yb])
      ;[0, 1, 2].forEach((k) => text(g, `${eng(vs[k], 'V')}`, xs[k] + 65, yt + 38, C.green, 12, 'center'))
    } else {
      const bx = topo === 'parallel' ? [xl + 120, xl + 260, xl + 400] : [xl + 270, xl + 400]
      if (topo === 'mixed') {
        wire([xl, yt], [xl + 40, yt])
        comp(g, 'R', xl + 40, yt, xl + 200, yt, `R₁ ${R1} Ω`, C.text, -1)
        wire([xl + 200, yt], [bx[0] + 0, yt])
      } else wire([xl, yt], [bx[0], yt])
      wire([bx[0], yt], [xr, yt])
      wire([xr, yt], [xr, yb])
      wire([xl, yb], [xr, yb])
      const rs = topo === 'parallel' ? [R1, R2, R3] : [R2, R3],
        ci = topo === 'parallel' ? [0, 1, 2] : [1, 2]
      bx.forEach((x, k) => {
        comp(g, 'R', x, yt, x, yb, `R${ci[k] + 1} ${rs[k]} Ω`, C.text, 1)
        text(g, `${eng(is[ci[k]], 'A')}`, x + 14, (yt + yb) / 2 + 4, C.yellow, 12)
        flow(
          g,
          [
            [x, yt],
            [x, yb],
          ],
          (is[ci[k]] / Math.max(...is)) * 0.8,
          t,
        )
      })
      loop.push([xl, yb], [xl, yt], [bx[0], yt])
      wire([xl, yt], [xl, yt])
    }
    flow(g, loop, (I / (V / 50)) * 0.8, t)
    dot(g, xl, yt)
    dot(g, xl, yb)
    text(g, `I = ${eng(I, 'A')}`, xl + 14, yt - 18, C.yellow, 14)
    text(g, `R_eq = ${eng(Req, 'Ω')}`, (xl + xr) / 2, yb + 38, C.text, 14, 'center')
  }
  return (
    <Lab2D
      title="Ohm's law & Kirchhoff's laws"
      sub="yellow dots = conventional current"
      animate
      draw={draw}
      readout={`I=\\dfrac{V}{R_{eq}}=${engTex(I, 'A')}\\qquad R_{eq}=${engTex(Req, '\\Omega')}\\qquad P=VI=${engTex(P, 'W')}\\qquad \\sum I_{in}=\\sum I_{out}\\ (\\text{KCL}),\\ \\ \\sum V=0\\ (\\text{KVL})`}
      controls={
        <>
          <Choice
            label="Resistor arrangement"
            value={topo}
            options={[
              ['series', 'Three in series'],
              ['parallel', 'Three in parallel'],
              ['mixed', 'R₁ in series with R₂ ∥ R₃'],
            ]}
            onChange={setTopo}
          />
          <Slider
            label="V"
            value={V}
            min={1}
            max={24}
            unit=" V"
            name="source voltage"
            def="EMF of the ideal battery."
            onChange={setV}
          />
          <Slider
            label="R_1"
            value={R1}
            min={10}
            max={1000}
            step={10}
            unit=" Ω"
            name="resistor 1"
            def="Resistance of R₁ in ohms."
            onChange={setR1}
          />
          <Slider
            label="R_2"
            value={R2}
            min={10}
            max={1000}
            step={10}
            unit=" Ω"
            name="resistor 2"
            def="Resistance of R₂ in ohms."
            onChange={setR2}
          />
          <Slider
            label="R_3"
            value={R3}
            min={10}
            max={1000}
            step={10}
            unit=" Ω"
            name="resistor 3"
            def="Resistance of R₃ in ohms."
            onChange={setR3}
          />
          <Note>
            Series: same current, voltages add (voltage divider). Parallel: same voltage, currents add
            (current divider). Check KVL by adding the green drops around the loop.
          </Note>
        </>
      }
    />
  )
}
