import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const MAT = {
  mild: ['Mild steel', 250],
  med: ['Medium-carbon steel', 380],
  alloy: ['Alloy steel', 600],
} as const
type Mt = keyof typeof MAT
export default function L03Shaft() {
  const [M, setM] = useState(300),
    [T, setT] = useState(400),
    [d, setD] = useState(35),
    [mat, setMat] = useState<Mt>('med'),
    [nTarget, setN] = useState(2)
  const Sy = MAT[mat][1]
  const stress = (dd: number) => {
    const s = (32 * M * 1e3) / (Math.PI * dd ** 3),
      t = (16 * T * 1e3) / (Math.PI * dd ** 3)
    return { s, t, vm: Math.sqrt(s * s + 3 * t * t), tr: Math.sqrt(s * s + 4 * t * t) }
  }
  const cur = stress(d),
    nVM = Sy / cur.vm,
    nTr = Sy / cur.tr
  const dReq = Math.cbrt(((32 * nTarget) / (Math.PI * Sy)) * Math.sqrt(M * M + 0.75 * T * T) * 1e3)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const ds: number[] = [],
      vm: number[] = [],
      tr: number[] = []
    for (let x = 15; x <= 80; x += 1) {
      const s = stress(x)
      ds.push(x)
      vm.push(Sy / s.vm)
      tr.push(Sy / s.tr)
    }
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 100, w: w - 120, h: h - 170 },
      [
        { x: ds, y: vm, color: C.green, label: 'von Mises n' },
        { x: ds, y: tr, color: C.orange, label: 'Tresca n' },
        { x: [15, 80], y: [nTarget, nTarget], color: C.red, dash: [5, 4], label: '' },
      ],
      { xr: [15, 80], yr: [0, 8], xlabel: 'shaft diameter d (mm)', ylabel: 'factor of safety n' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(d), Y(Math.min(nVM, 8)), 6, 0, 7)
    g.fill()
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.setLineDash([3, 3])
    g.beginPath()
    g.moveTo(X(dReq), Y(0))
    g.lineTo(X(dReq), Y(nTarget))
    g.stroke()
    g.setLineDash([])
    text(g, `d_min for n=${nTarget}: ${dReq.toFixed(1)} mm`, X(dReq) + 6, Y(0) - 8, C.red, 12)
    // shaft picture
    const sh = Math.max(12, d * 0.7)
    g.fillStyle = '#8fa3c7'
    g.fillRect(90, 40 - sh / 2, w - 200, sh)
    g.fillStyle = C.blue
    g.fillRect(w / 2 - 8, 14, 16, 52)
    text(g, 'bending moment M + torque T', w / 2, 84, C.axis, 12, 'center')
    text(
      g,
      `σ = ${cur.s.toFixed(0)}  τ = ${cur.t.toFixed(0)}  σ′ = ${cur.vm.toFixed(0)} MPa`,
      90,
      h - 24,
      C.text,
      13,
    )
  }
  return (
    <Lab2D
      title="Shaft under bending + torsion"
      sub="distortion-energy (von Mises) and max-shear (Tresca) factors of safety"
      draw={draw}
      readout={`\\sigma=\\frac{32M}{\\pi d^3},\\ \\tau=\\frac{16T}{\\pi d^3}\\quad \\sigma'=\\sqrt{\\sigma^2+3\\tau^2}\\quad n_{vM}=\\frac{S_y}{\\sigma'}=${nVM.toFixed(2)}\\quad n_{Tresca}=${nTr.toFixed(2)}\\quad d_{req}=${dReq.toFixed(1)}\\ \\text{mm}`}
      controls={
        <>
          <Choice
            label="Shaft material"
            value={mat}
            options={(Object.keys(MAT) as Mt[]).map(
              (x) => [x, `${MAT[x][0]} (Sy=${MAT[x][1]})`] as [Mt, string],
            )}
            onChange={setMat}
          />
          <Slider
            label="M"
            value={M}
            min={0}
            max={800}
            step={10}
            unit=" N·m"
            name="bending moment"
            def="Peak bending moment at the critical section."
            onChange={setM}
          />
          <Slider
            label="T"
            value={T}
            min={0}
            max={800}
            step={10}
            unit=" N·m"
            name="torque"
            def="Transmitted torque."
            onChange={setT}
          />
          <Slider
            label="d"
            value={d}
            min={15}
            max={80}
            step={1}
            unit=" mm"
            name="shaft diameter"
            def="Solid round shaft diameter."
            onChange={setD}
          />
          <Slider
            label="n"
            value={nTarget}
            min={1}
            max={4}
            step={0.25}
            unit=""
            name="design factor of safety"
            def="Target factor of safety used to size the shaft."
            onChange={setN}
          />
          <Note>
            Stresses fall as 1/d³, so a small increase in diameter buys a large gain in safety. Tresca is
            always the more conservative (it uses 4τ² instead of 3τ²). The shaft-diameter formula d =
            [32n/(πS_y)·√(M² + ¾T²)]^(1/3) comes straight from setting n = S_y/σ′.
          </Note>
        </>
      }
    />
  )
}
