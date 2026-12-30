import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

const MAT = { al: ['Aluminium', 205], cu: ['Copper', 385], st: ['Steel', 45] } as const
type M = keyof typeof MAT
export default function L02Fin() {
  const [mat, setMat] = useState<M>('st'),
    [L, setL] = useState(0.1),
    [t, setT] = useState(2),
    [h, setH] = useState(50)
  const k = MAT[mat][1],
    tt = t / 1000,
    Tb = 100,
    Tinf = 25,
    wid = 0.1
  const m = Math.sqrt((2 * h) / (k * tt)),
    mL = m * L
  const q = Math.sqrt(h * 2 * wid * k * wid * tt) * (Tb - Tinf) * Math.tanh(mL)
  const eff = Math.tanh(mL) / mL
  const xs: number[] = [],
    Ts: number[] = []
  for (let i = 0; i <= 100; i++) {
    const x = (L * i) / 100
    xs.push(x * 100)
    Ts.push(Tinf + ((Tb - Tinf) * Math.cosh(m * (L - x))) / Math.cosh(mL))
  }
  const draw = (g: CanvasRenderingContext2D, w: number, hh: number) => {
    const b = { x: 70, y: 150, w: w - 110, h: hh - 220 }
    const { X, Y } = plotBox(
      g,
      b,
      [
        { x: xs, y: Ts, color: C.orange, label: 'T(x) along fin' },
        { x: [0, L * 100], y: [Tinf, Tinf], color: C.axis, dash: [4, 4] },
      ],
      { xr: [0, Math.max(L * 100, 1)], yr: [20, 105], xlabel: 'distance from base x (cm)', ylabel: 'T (°C)' },
    )
    void Y
    // fin picture coloured by local temperature
    const fx = b.x,
      fw = b.w,
      fy = 40,
      fh = Math.max(10, Math.min(60, t * 6))
    for (let i = 0; i < 100; i++) {
      const T = Ts[i]
      const f = (T - Tinf) / (Tb - Tinf)
      g.fillStyle = `hsl(${240 - 240 * f},80%,${35 + 20 * f}%)`
      g.fillRect(X(xs[i]), fy, fw / 100 + 1, fh)
    }
    g.fillStyle = '#8fa3c7'
    g.fillRect(fx - 24, fy - 20, 24, fh + 40)
    g.fillStyle = C.axis
    g.font = '11px system-ui'
    g.textAlign = 'left'
    g.fillText('hot wall (100 °C)', fx - 60, fy + fh + 36)
  }
  return (
    <Lab2D
      title="Fin — temperature along an extended surface"
      sub="rectangular fin, insulated tip, base at 100 °C, air at 25 °C"
      draw={draw}
      readout={`m=\\sqrt{\\tfrac{2h}{kt}}=${m.toFixed(1)}\\ \\text{m}^{-1}\\quad mL=${mL.toFixed(2)}\\quad q_f=\\sqrt{hPkA}\\,\\theta_b\\tanh mL=${q.toFixed(1)}\\ \\text{W}\\quad \\eta_f=\\frac{\\tanh mL}{mL}=${(eff * 100).toFixed(0)}\\%`}
      controls={
        <>
          <Choice
            label="Fin material"
            value={mat}
            options={(Object.keys(MAT) as M[]).map(
              (x) => [x, `${MAT[x][0]} (k=${MAT[x][1]})`] as [M, string],
            )}
            onChange={setMat}
          />
          <Slider
            label="L"
            value={L}
            min={0.01}
            max={0.2}
            step={0.005}
            unit=" m"
            name="fin length"
            def="Length from the wall to the (insulated) tip."
            onChange={setL}
          />
          <Slider
            label="t"
            value={t}
            min={1}
            max={10}
            step={0.5}
            unit=" mm"
            name="fin thickness"
            def="Thickness of the fin; thicker fins conduct heat better along their length."
            onChange={setT}
          />
          <Slider
            label="h"
            value={h}
            min={5}
            max={200}
            step={5}
            unit=" W/m²K"
            name="convection coefficient"
            def="Heat-transfer coefficient between the fin surface and the air."
            onChange={setH}
          />
          <Note>
            A long fin of a poor conductor is cold at the tip: past mL ≈ 3 extra length adds almost nothing
            (tanh → 1) and the efficiency drops. Use copper or a thicker fin to keep the tip hot — or add more
            short fins instead.
          </Note>
        </>
      }
    />
  )
}
