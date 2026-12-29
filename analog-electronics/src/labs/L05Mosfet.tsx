import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const lam = 0.02
const id = (k: number, vgs: number, vth: number, vds: number) => {
  const vov = vgs - vth
  if (vov <= 0) return 0
  return vds < vov ? k * (vov * vds - (vds * vds) / 2) : 0.5 * k * vov * vov * (1 + lam * vds)
}
export default function L05Mosfet() {
  const [vgs, setVgs] = useState(2.5),
    [vth, setVth] = useState(1),
    [k, setK] = useState(2),
    [RD, setRD] = useState(2),
    [VDD, setVDD] = useState(10)
  // Q-point: intersect id(vds) with (VDD - vds)/RD  (k in mA/V², RD in kΩ, → mA)
  let lo = 0,
    hi = VDD
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    if (id(k, vgs, vth, m) < (VDD - m) / RD) lo = m
    else hi = m
  }
  const vdsQ = (lo + hi) / 2,
    idQ = id(k, vgs, vth, vdsQ),
    vov = vgs - vth
  const sat = vdsQ >= vov && vov > 0
  const gm = sat ? k * vov : 0,
    ro = sat ? 1 / (0.5 * k * vov * vov * lam + 1e-9) : Infinity
  const Av = -gm * (1 / (1 / RD + 1 / ro))
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const vs: number[] = [],
      curves = [vth + 0.5, vth + 1, vth + 1.5, vth + 2, vth + 2.5, vth + 3].map((v, n) => {
        const ys: number[] = []
        vs.length = 0
        for (let x = 0; x <= VDD; x += 0.1) {
          vs.push(x)
          ys.push(id(k, v, vth, x))
        }
        return {
          x: [...vs],
          y: ys,
          color: ['#3a4a6b', '#46567a', '#566893', '#6b7da3', '#8296bd', '#9bb0d8'][n],
          label: '',
        }
      })
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 30, w: w - 110, h: h - 100 },
      [
        ...curves,
        { x: [0, VDD], y: [VDD / RD, 0], color: C.red, label: 'load line', dash: [5, 4] },
        { x: vs, y: vs.map((x) => id(k, vgs, vth, x)), color: C.orange, label: `Vgs = ${vgs.toFixed(1)} V` },
      ],
      { xr: [0, VDD], yr: [0, Math.max(VDD / RD, idQ * 1.3)], xlabel: 'V_DS (V)', ylabel: 'I_D (mA)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(vdsQ), Y(idQ), 7, 0, 7)
    g.fill()
    text(g, 'Q', X(vdsQ) + 10, Y(idQ) - 8, '#fff', 14)
    // saturation boundary
    const bx: number[] = [],
      by: number[] = []
    for (let v = vth; v <= vth + 3.2; v += 0.1) {
      bx.push(v - vth)
      by.push(id(k, v, vth, v - vth))
    }
    g.strokeStyle = C.cyan
    g.setLineDash([3, 3])
    g.beginPath()
    bx.forEach((x, i) => (i ? g.lineTo(X(x), Y(by[i])) : g.moveTo(X(x), Y(by[i]))))
    g.stroke()
    g.setLineDash([])
    text(g, 'cyan: triode / saturation boundary', X(VDD * 0.55), Y(idQ * 0.4), C.cyan, 11)
  }
  return (
    <Lab2D
      title="NMOS common-source amplifier — I–V curves and Q-point"
      sub="square-law MOSFET with a drain resistor; the operating point is the load-line intersection"
      draw={draw}
      readout={`I_D=\\tfrac12k(V_{GS}-V_{th})^2=${idQ.toFixed(2)}\\text{ mA}\\quad V_{DS}=${vdsQ.toFixed(2)}\\text{ V}\\ (${sat ? '\\text{saturation}' : vov <= 0 ? '\\text{cut-off}' : '\\text{triode}'})\\quad g_m=k V_{ov}=${gm.toFixed(2)}\\text{ mS}\\quad A_v=-g_m(R_D\\|r_o)=${Av.toFixed(1)}`}
      controls={
        <>
          <Slider
            label="V_{GS}"
            value={vgs}
            min={0}
            max={5}
            step={0.1}
            unit=" V"
            name="gate-source voltage"
            def="DC bias on the gate."
            onChange={setVgs}
          />
          <Slider
            label="V_{th}"
            value={vth}
            min={0.4}
            max={2}
            step={0.1}
            unit=" V"
            name="threshold voltage"
            def="Gate voltage at which a channel forms."
            onChange={setVth}
          />
          <Slider
            label="k"
            value={k}
            min={0.5}
            max={5}
            step={0.5}
            unit=" mA/V²"
            name="transconductance parameter"
            def="μCox·W/L: sets how strongly the gate controls the current."
            onChange={setK}
          />
          <Slider
            label="R_{D}"
            value={RD}
            min={0.5}
            max={5}
            step={0.5}
            unit=" kΩ"
            name="drain resistor"
            def="Load resistor from the drain to the supply."
            onChange={setRD}
          />
          <Slider
            label="V_{DD}"
            value={VDD}
            min={5}
            max={15}
            step={1}
            unit=" V"
            name="supply voltage"
            def="Supply voltage."
            onChange={setVDD}
          />
          <Note>
            Biased in saturation the MOSFET is a voltage-controlled current source with g_m = k·V_ov: the gate
            swing becomes a drain-current swing, and the drain resistor turns it into a larger, inverted
            voltage swing. Raise V_GS too far and V_DS drops below V_ov — the device enters the triode region
            and the gain collapses.
          </Note>
        </>
      }
    />
  )
}
