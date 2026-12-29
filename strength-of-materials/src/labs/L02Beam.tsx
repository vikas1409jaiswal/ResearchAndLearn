import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

type Sup = 'ss' | 'cant'
export default function L02Beam() {
  const [sup, setSup] = useState<Sup>('ss')
  const [P, setP] = useState(20),
    [a, setA] = useState(2),
    [w, setW] = useState(10),
    [L, setL] = useState(6)
  const [EI, setEI] = useState(20000)
  const n = 240,
    xs: number[] = [],
    V: number[] = [],
    M: number[] = [],
    D: number[] = []
  const aa = Math.min(a, L)
  const RA = sup === 'ss' ? (P * (L - aa) + (w * L * L) / 2) / L : P + w * L
  const MA = sup === 'cant' ? -(P * aa + (w * L * L) / 2) : 0
  for (let i = 0; i <= n; i++) {
    const x = (L * i) / n
    const v = RA - w * x - (x > aa ? P : 0)
    const m = MA + RA * x - (w * x * x) / 2 - (x > aa ? P * (x - aa) : 0)
    xs.push(x)
    V.push(v)
    M.push(m)
  }
  const dx = L / n,
    th: number[] = [0],
    y: number[] = [0]
  for (let i = 1; i <= n; i++) th.push(th[i - 1] + (M[i - 1] / EI) * dx)
  for (let i = 1; i <= n; i++) y.push(y[i - 1] + th[i - 1] * dx)
  const slopeFix = sup === 'ss' ? -y[n] / L : 0
  for (let i = 0; i <= n; i++) D.push((y[i] + slopeFix * xs[i]) * 1000)
  const Mmax = Math.max(...M.map(Math.abs)),
    Vmax = Math.max(...V.map(Math.abs)),
    Dmax = Math.max(...D.map(Math.abs))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const L0 = 70,
      bw = W - 110
    const X = (x: number) => L0 + (x / L) * bw
    g.strokeStyle = C.text
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(X(0), 50)
    g.lineTo(X(L), 50)
    g.stroke()
    g.fillStyle = C.blue
    if (sup === 'ss') {
      ;[0, L].forEach((x) => {
        g.beginPath()
        g.moveTo(X(x), 56)
        g.lineTo(X(x) - 10, 74)
        g.lineTo(X(x) + 10, 74)
        g.fill()
      })
    } else {
      g.fillRect(X(0) - 10, 22, 10, 56)
    }
    g.strokeStyle = C.orange
    g.lineWidth = 2.5
    g.beginPath()
    g.moveTo(X(aa), 8)
    g.lineTo(X(aa), 44)
    g.stroke()
    g.fillStyle = C.orange
    g.beginPath()
    g.moveTo(X(aa), 46)
    g.lineTo(X(aa) - 6, 36)
    g.lineTo(X(aa) + 6, 36)
    g.fill()
    text(g, `${P} kN`, X(aa) + 8, 18, C.orange, 12)
    g.strokeStyle = C.green
    g.lineWidth = 1.5
    for (let k = 0; k <= 12; k++) {
      const x = X((L * k) / 12)
      g.beginPath()
      g.moveTo(x, 26)
      g.lineTo(x, 42)
      g.stroke()
    }
    text(g, `${w} kN/m`, X(L) - 56, 18, C.green, 12)
    const h = (H - 210) / 3
    plotBox(g, { x: L0, y: 100, w: bw, h }, [{ x: xs, y: V, color: C.blue }], {
      ylabel: 'V (kN)',
      xr: [0, L],
      yr: [-Vmax * 1.2 - 1, Vmax * 1.2 + 1],
    })
    plotBox(g, { x: L0, y: 100 + h + 34, w: bw, h }, [{ x: xs, y: M, color: C.red }], {
      ylabel: 'M (kN·m)',
      xr: [0, L],
      yr: [-Mmax * 1.2 - 1, Mmax * 1.2 + 1],
    })
    plotBox(g, { x: L0, y: 100 + 2 * (h + 34), w: bw, h }, [{ x: xs, y: D, color: C.green }], {
      ylabel: 'deflection (mm)',
      xlabel: 'x (m)',
      xr: [0, L],
      yr: [-Dmax * 1.2 - 0.1, Dmax * 1.2 + 0.1],
    })
  }
  return (
    <Lab2D
      title="Beam bending — shear force, bending moment, deflection"
      sub="diagrams from equilibrium and double integration of M/EI (sagging moment +)"
      draw={draw}
      readout={`|V|_{max}=${Vmax.toFixed(1)}\\ \\text{kN}\\quad |M|_{max}=${Mmax.toFixed(1)}\\ \\text{kN·m}\\quad |y|_{max}=${Dmax.toFixed(2)}\\ \\text{mm}`}
      controls={
        <>
          <Choice
            value={sup}
            options={[
              ['ss', 'Simply supported'],
              ['cant', 'Cantilever (fixed at left)'],
            ]}
            onChange={setSup}
          />
          <Slider
            label="P"
            value={P}
            min={0}
            max={60}
            step={2}
            unit=" kN"
            name="point load"
            def="Concentrated load; a step in the shear diagram and a kink in the moment diagram."
            onChange={setP}
          />
          <Slider
            label="a"
            value={a}
            min={0.5}
            max={L}
            step={0.5}
            unit=" m"
            name="load position"
            def="Distance of the point load from the left end."
            onChange={setA}
          />
          <Slider
            label="w"
            value={w}
            min={0}
            max={30}
            step={1}
            unit=" kN/m"
            name="UDL intensity"
            def="Uniformly distributed load: shear varies linearly, moment parabolically."
            onChange={setW}
          />
          <Slider
            label="L"
            value={L}
            min={2}
            max={10}
            step={0.5}
            unit=" m"
            name="span"
            def="Beam length; deflection grows with L⁴ for a UDL."
            onChange={setL}
          />
          <Slider
            label="EI"
            value={EI}
            min={5000}
            max={60000}
            step={1000}
            unit=" kN·m²"
            name="flexural rigidity"
            def="Young's modulus × second moment of area: resistance to bending."
            onChange={setEI}
          />
          <Note>
            dM/dx = V and dV/dx = −w: the slope of each diagram is the value of the one above. Maximum moment
            occurs where V = 0 (or changes sign).
          </Note>
        </>
      }
    />
  )
}
