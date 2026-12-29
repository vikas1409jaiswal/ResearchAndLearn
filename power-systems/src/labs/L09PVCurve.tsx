import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09PVCurve() {
  const [v, set] = useVals({ P: 1, tp: 0.3, X: 0.15, Rr: 0.03 })
  const solveV = (p: number) => {
    const q = p * v.tp,
      b = 2 * (v.Rr * p + v.X * q) - 1,
      c2 = (v.Rr * p + v.X * q) ** 2 + (v.X * p - v.Rr * q) ** 2,
      D = b * b - 4 * c2
    if (D < 0 || b >= 0) return null
    return Math.sqrt((-b + Math.sqrt(D)) / 2)
  }
  const Pmax = (() => {
      let m = 0
      for (let p = 0.01; p < 6; p += 0.01) if (solveV(p) !== null) m = p
      return m
    })(),
    ps = lin(0.01, Math.max(Pmax, 0.1), 120).filter((p) => solveV(p) !== null),
    V2 = solveV(v.P)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: ps, y: ps.map((p) => solveV(p) as number), color: C.blue, label: 'V2(P)' }],
        opts: {
          xlabel: 'load power P [pu]',
          ylabel: 'receiving-end voltage [pu]',
          xr: [0, Math.max(Pmax * 1.05, 0.5)],
          yr: [0, 1.1],
        },
        mark: V2 === null ? undefined : [v.P, V2],
      },
    ])
  }
  return (
    <Lab2D
      title="Voltage at the receiving end: the PV (nose) curve"
      sub="a source behind a line impedance feeding a constant-power load: voltage collapse"
      draw={draw}
      readout={`V_2^4+\\big[2(RP+XQ)-V_1^2\\big]V_2^2+|Z|^2(P^2+Q^2)=0\\quad V_2=${V2 === null ? '\\\\text{no solution (collapse)}' : fmt(V2, 3)}\\ \\text{pu}\\quad P_{max}\\approx${fmt(Pmax, 2)}\\ \\text{pu}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label={'P'}
            name="load active power"
            def="Active power drawn by the load. Beyond the nose of the curve there is no solution, and the voltage collapses."
            min={0.1}
            max={3}
            step={0.05}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="tp"
            label={'\\tan\\varphi'}
            name="load Q/P (lagging +)"
            def="Reactive power of the load divided by its active power. Negative means a leading load, which supports the voltage."
            min={-0.5}
            max={0.8}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="X"
            label={'X'}
            name="line reactance"
            def="Reactance between the source and the load. A larger one lowers the power that can be delivered."
            min={0.1}
            max={0.5}
            step={0.01}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="Rr"
            label={'R'}
            name="line resistance"
            def="Resistance between the source and the load. It adds to the voltage drop caused by active power."
            min={0}
            max={0.1}
            step={0.01}
            unit=" pu"
          />
          <Note>
            {
              'For a source of 1 pu voltage feeding a constant-power load through the line impedance R + jX, the receiving-end voltage obeys a quadratic in V2². Two solutions exist for each load: the upper one is the normal operating point; they merge at the nose of the curve, which is the maximum power that can be delivered. Beyond it there is no solution, which is voltage collapse. Lagging loads (positive tan φ) reduce the maximum; adding capacitive Q support (negative tan φ) raises the nose and the voltage. Controls (tap changers, shunt capacitors) keep operation well to the right of the nose, usually with a 10 to 20 per cent margin.'
            }
          </Note>
        </>
      }
    />
  )
}
