import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Flywheel() {
  const [v, set] = useVals({ Tm: 200, K: 2, N: 1000, I: 2 })
  const w0 = (v.N * 2 * Math.PI) / 60,
    dE = 2 * v.K * v.Tm,
    wf = (th: number) => Math.sqrt(Math.max(1, w0 * w0 - ((2 * v.Tm * v.K) / v.I) * Math.cos(th)))
  const wmax = wf(Math.PI),
    wmin = wf(0),
    Cs = (wmax - wmin) / w0,
    Ireq = dE / (0.02 * w0 * w0)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const th = lin(0, 2 * Math.PI, 160)
    plots(g, W, H, [
      {
        curves: [
          {
            x: th.map((t) => (t * 180) / Math.PI),
            y: th.map((t) => v.Tm * (1 + v.K * Math.sin(t))),
            color: C.orange,
            label: 'T(θ)',
          },
          { x: [0, 360], y: [v.Tm, v.Tm], color: C.axis, label: 'mean' },
        ],
        opts: { xlabel: 'crank angle [deg]', ylabel: 'torque [N·m]', xr: [0, 360] },
      },
      {
        curves: [
          {
            x: th.map((t) => (t * 180) / Math.PI),
            y: th.map((t) => (wf(t) * 60) / (2 * Math.PI)),
            color: C.blue,
            label: 'N(θ)',
          },
        ],
        opts: { xlabel: 'crank angle [deg]', ylabel: 'speed [rpm]', xr: [0, 360] },
      },
    ])
  }
  return (
    <Lab2D
      title="Flywheel sizing: coefficient of speed fluctuation"
      sub="torque pulses in, steady shaft speed out"
      draw={draw}
      readout={`\\Delta E=2KT_m=${fmt(dE, 0)}\\ \\text{J}\\quad C_s=\\dfrac{\\omega_{max}-\\omega_{min}}{\\omega}=${fmt(Cs, 4)}\\quad I=\\dfrac{\\Delta E}{C_s\\omega^2}\\Rightarrow I_{req}(C_s=0.02)=${fmt(Ireq, 2)}\\ \\text{kg·m}^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Tm"
            label={'T_m'}
            name="mean torque"
            def="Average torque of the engine over a cycle, equal to the steady load torque."
            min={50}
            max={500}
            step={10}
            unit=" N·m"
          />
          <Sl
            v={v}
            set={set}
            k="K"
            label={'K'}
            name="torque swing ratio"
            def="Peak variation of the engine torque about its mean, divided by the mean."
            min={0.5}
            max={4}
            step={0.1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="mean speed"
            def="Average speed of the shaft. A faster shaft needs a much smaller flywheel."
            min={200}
            max={3000}
            step={50}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="I"
            label={'I'}
            name="flywheel inertia"
            def="Moment of inertia of the flywheel. A larger one reduces the speed fluctuation."
            min={0.1}
            max={10}
            step={0.1}
            unit=" kg·m²"
          />
          <Note>
            {
              'The flywheel stores the surplus energy while the engine torque exceeds the load (mean) torque and returns it when torque is below. The largest energy swing ΔE is the area of the torque diagram between the points where it crosses the mean. For a chosen coefficient of speed fluctuation Cs, I = ΔE/(Cs ω²): the inertia falls with the SQUARE of speed, so put flywheels on the fast shaft. Torque modelled as T = Tm (1 + K sin θ).'
            }
          </Note>
        </>
      }
    />
  )
}
