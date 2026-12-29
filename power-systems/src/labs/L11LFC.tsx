import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L11LFC() {
  const [v, set] = useVals({ H: 5, Dd: 1, Rd: 0.05, Tg: 0.2, Tt: 0.5, dl: 0.05 })
  const f0 = 50,
    dt = 0.01,
    M = 2 * v.H
  const ts: number[] = [],
    df: number[] = [],
    pm: number[] = []
  let f = 0,
    pg = 0,
    pt = 0,
    nadir = 0
  for (let t = 0; t <= 20; t += dt) {
    if (Math.round(t / dt) % 10 === 0) {
      ts.push(t)
      df.push(f * f0)
      pm.push(pt)
    }
    const df_ = (pt - v.dl - v.Dd * f) / M,
      dpg = (-f / v.Rd - pg) / v.Tg,
      dpt = (pg - pt) / v.Tt
    f += df_ * dt
    pg += dpg * dt
    pt += dpt * dt
    if (f < nadir) nadir = f
  }
  const dss = -v.dl / (v.Dd + 1 / v.Rd)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: ts, y: df, color: C.red, label: 'Δf [Hz]' }],
        opts: { xlabel: 'time [s]', ylabel: 'frequency deviation [Hz]', xr: [0, 20] },
        mark: [ts[ts.length - 1], df[df.length - 1]],
      },
      {
        curves: [
          { x: ts, y: pm, color: C.blue, label: 'ΔPm [pu]' },
          { x: [0, 20], y: [v.dl, v.dl], color: C.axis, label: 'ΔPL' },
        ],
        opts: { xlabel: 'time [s]', ylabel: 'turbine output change [pu]', xr: [0, 20] },
      },
    ])
  }
  return (
    <Lab2D
      title="Load-frequency control of a single area"
      sub="governor droop and the frequency dip after a sudden load increase"
      draw={draw}
      readout={`\\Delta f_{ss}=-\\dfrac{\\Delta P_L}{D+1/R}=${fmt(dss * f0, 3)}\\ \\text{Hz}\\quad \\text{nadir}=${fmt(nadir * f0, 3)}\\ \\text{Hz}\\quad 2H\\dfrac{d\\Delta f}{dt}=\\Delta P_m-\\Delta P_L-D\\Delta f`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="H"
            label={'H'}
            name="inertia constant"
            def="Kinetic energy of the rotating machines at rated speed divided by their rated power. More inertia slows the fall in frequency."
            min={2}
            max={8}
            step={0.5}
            unit=" s"
          />
          <Sl
            v={v}
            set={set}
            k="Dd"
            label={'D'}
            name="load damping"
            def="Change in load power for a change in frequency, both per unit. Motors slow down and draw less, which helps."
            min={0}
            max={2}
            step={0.1}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="Rd"
            label={'R'}
            name="speed regulation (droop)"
            def="Fall in frequency that makes the governor raise output by its full rating. A smaller droop leaves a smaller final error."
            min={0.02}
            max={0.1}
            step={0.005}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="Tg"
            label={'T_g'}
            name="governor time constant"
            def="Time the governor needs to make about 63 % of its change after a sudden change in frequency."
            min={0.05}
            max={0.5}
            step={0.05}
            unit=" s"
          />
          <Sl
            v={v}
            set={set}
            k="Tt"
            label={'T_t'}
            name="turbine time constant"
            def="Time the turbine needs to make about 63 % of its power change after the valve has moved."
            min={0.2}
            max={1}
            step={0.05}
            unit=" s"
          />
          <Sl
            v={v}
            set={set}
            k="dl"
            label={'\\Delta P_L'}
            name="load step"
            def="Sudden increase in load at time zero, on the area's power base."
            min={0.01}
            max={0.2}
            step={0.01}
            unit=" pu"
          />
          <Note>
            {
              'The swing equation 2H d(Δf)/dt = ΔPm − ΔPL − DΔf gives the frequency; the governor with droop R raises the turbine setting by −Δf/R, followed by the turbine lag. Primary control alone leaves a steady-state offset Δf = −ΔPL/(D + 1/R); secondary control (integral action on the area-control error) removes it. Large inertia slows and reduces the initial dip; a smaller droop (a stiffer governor) reduces the final offset. Per-unit on the system base; nominal frequency 50 Hz.'
            }
          </Note>
        </>
      }
    />
  )
}
