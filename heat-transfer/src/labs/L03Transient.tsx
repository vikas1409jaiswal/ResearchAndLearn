import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const MAT = {
  cu: ['Copper', 385, 8933, 385],
  st: ['Steel', 45, 7800, 480],
  gl: ['Glass', 1.0, 2500, 840],
  wd: ['Wood', 0.17, 700, 1700],
} as const
type M = keyof typeof MAT
const Ti = 500,
  Tinf = 25
/** first root of 1 - z cot z = Bi (sphere) */
function zeta1(Bi: number) {
  let lo = 1e-6,
    hi = Math.PI - 1e-6
  for (let i = 0; i < 60; i++) {
    const z = (lo + hi) / 2
    if (1 - z / Math.tan(z) < Bi) lo = z
    else hi = z
  }
  return (lo + hi) / 2
}
export default function L03Transient() {
  const [mat, setMat] = useState<M>('gl'),
    [r, setR] = useState(0.03),
    [h, setH] = useState(100)
  const [, k, rho, cp] = MAT[mat]
  const Lc = r / 3,
    Bi = (h * Lc) / k,
    Bir = (h * r) / k
  const tau = (rho * cp * Lc) / h,
    alpha = k / (rho * cp)
  const z = zeta1(Bir),
    C1 = (4 * (Math.sin(z) - z * Math.cos(z))) / (2 * z - Math.sin(2 * z))
  const tmax = 4 * tau
  const ts: number[] = [],
    lump: number[] = [],
    cen: number[] = [],
    sur: number[] = []
  for (let i = 0; i <= 120; i++) {
    const t = (tmax * i) / 120,
      Fo = (alpha * t) / (r * r),
      th = C1 * Math.exp(-z * z * Fo)
    ts.push(t)
    lump.push(Tinf + (Ti - Tinf) * Math.exp(-t / tau))
    cen.push(Tinf + (Ti - Tinf) * Math.min(1, th))
    sur.push(Tinf + (Ti - Tinf) * Math.min(1, th * (Math.sin(z) / z)))
  }
  const ok = Bi < 0.1
  const draw = (g: CanvasRenderingContext2D, w: number, hh: number) => {
    plotBox(
      g,
      { x: 70, y: 30, w: w - 110, h: hh - 100 },
      [
        { x: ts, y: lump, color: C.green, label: 'lumped (uniform T)' },
        { x: ts, y: cen, color: C.red, label: 'centre (exact-ish)' },
        { x: ts, y: sur, color: C.blue, label: 'surface' },
      ],
      { xr: [0, tmax], yr: [0, Ti], xlabel: 't (s)', ylabel: 'T (°C)' },
    )
    text(
      g,
      ok
        ? `Bi = ${Bi.toFixed(3)} < 0.1: lumped model is valid — the sphere stays nearly uniform`
        : `Bi = ${Bi.toFixed(2)} > 0.1: gradients inside matter — the centre lags the surface`,
      80,
      hh - 18,
      ok ? C.green : C.orange,
      13,
    )
  }
  return (
    <Lab2D
      title="Transient cooling of a hot sphere — lumped capacitance"
      sub="500 °C sphere quenched in 25 °C fluid; lumped vs 1-term series solution"
      draw={draw}
      readout={`Bi=\\frac{hL_c}{k}=${Bi.toFixed(3)}\\quad \\tau=\\frac{\\rho c L_c}{h}=${tau.toFixed(1)}\\ \\text{s}\\quad \\frac{T-T_\\infty}{T_i-T_\\infty}=e^{-t/\\tau}`}
      controls={
        <>
          <Choice
            label="Body material"
            value={mat}
            options={(Object.keys(MAT) as M[]).map(
              (x) => [x, `${MAT[x][0]} (k=${MAT[x][1]})`] as [M, string],
            )}
            onChange={setMat}
          />
          <Slider
            label="r"
            value={r}
            min={0.005}
            max={0.1}
            step={0.005}
            unit=" m"
            name="sphere radius"
            def="Larger bodies take longer to cool and have bigger internal gradients."
            onChange={setR}
          />
          <Slider
            label="h"
            value={h}
            min={10}
            max={1000}
            step={10}
            unit=" W/m²K"
            name="convection coefficient"
            def="Surface heat-transfer coefficient; high h means an aggressive quench."
            onChange={setH}
          />
          <Note>
            Biot number = internal conduction resistance ÷ surface convection resistance. Small Bi (copper,
            small, gentle cooling) → the body is isothermal and the simple exponential is exact. Large Bi
            (wood, glass) → surface cools first and the centre lags — the lumped curve is wrong.
          </Note>
        </>
      }
    />
  )
}
