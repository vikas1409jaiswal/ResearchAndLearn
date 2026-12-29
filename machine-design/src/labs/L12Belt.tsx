import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Belt() {
  const [v, set] = useVals({ F1: 800, mp: 0.3, f: 0.4, phi: 180, vs: 20 })
  const e = Math.exp((v.f * v.phi * Math.PI) / 180),
    Hp = (vv: number) => ((v.F1 - v.mp * vv * vv) * (1 - 1 / e) * vv) / 1000
  const vopt = Math.sqrt(v.F1 / (3 * v.mp)),
    Fc = v.mp * v.vs ** 2,
    F2 = Fc + (v.F1 - Fc) / e,
    vsx = lin(1, 60, 120).filter((x) => v.F1 - v.mp * x * x > 0)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: vsx, y: vsx.map(Hp), color: C.orange, label: 'H(v)' }],
        opts: { xlabel: 'belt speed v [m/s]', ylabel: 'power capacity [kW]', xr: [0, 60] },
        mark: v.F1 - Fc > 0 ? [v.vs, Hp(v.vs)] : undefined,
      },
    ])
  }
  return (
    <Lab2D
      title="Flat belt power capacity"
      sub="centrifugal tension reduces power at high speed: an optimum belt speed exists"
      draw={draw}
      readout={`e^{f\\phi}=${fmt(e, 2)}\\quad F_c=m'v^2=${fmt(Fc, 0)}\\ \\text{N}\\quad F_2=F_c+\\dfrac{F_1-F_c}{e^{f\\phi}}=${fmt(F2, 0)}\\ \\text{N}\\quad H=(F_1-F_2)v=${fmt(Hp(v.vs), 2)}\\ \\text{kW}\\quad v_{opt}=\\sqrt{\\dfrac{F_1}{3m'}}=${fmt(vopt, 1)}\\ \\text{m/s}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="F1"
            label={'F_{1,max}'}
            name="allowable tight-side tension"
            def="Largest tension the belt may carry on its tight side."
            min={200}
            max={2000}
            step={50}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="mp"
            label={"m'"}
            name="belt mass per metre"
            def="Mass of one metre of belt. A heavier belt loses more of its tension to centrifugal force."
            min={0.1}
            max={1}
            step={0.05}
            unit=" kg/m"
          />
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="friction coefficient"
            def="Friction force divided by normal force between belt and pulley. It limits the ratio of the two tensions."
            min={0.2}
            max={0.8}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="phi"
            label={'\\phi'}
            name="wrap angle"
            def="Angle over which the belt touches the pulley. More wrap allows a larger tension ratio."
            min={120}
            max={240}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="vs"
            label={'v'}
            name="belt speed"
            def="Speed of the belt. Power rises with it at first, then falls as centrifugal tension takes over."
            min={5}
            max={60}
            step={1}
            unit=" m/s"
          />
          <Note>
            {
              'The belt’s own mass flung outward adds a centrifugal tension Fc = m′v² to both sides, which uses up part of the allowable tension and does no work. Power H = (F1 − F2) v, with (F1 − Fc)/(F2 − Fc) = e^(f φ). Setting dH/dv = 0 gives the optimum belt speed v = sqrt(F1/(3 m′)), the speed for which Fc is one third of F1; beyond it capacity falls. Slip is governed by the smaller pulley angle of wrap.'
            }
          </Note>
        </>
      }
    />
  )
}
