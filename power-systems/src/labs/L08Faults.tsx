import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Faults() {
  const [v, set] = useVals({ X1: 0.2, X2: 0.2, X0: 0.6, Xf: 0 })
  const Ib = 100e6 / (Math.sqrt(3) * 132e3),
    I3 = 1 / (v.X1 + v.Xf),
    Islg = 3 / (v.X1 + v.X2 + v.X0 + 3 * v.Xf),
    Ill = Math.sqrt(3) / (v.X1 + v.X2 + v.Xf)
  const dlg = (x0: number) => {
    const e = x0 + 3 * v.Xf,
      ia1 = 1 / (v.X1 + (v.X2 * e) / (v.X2 + e))
    return { In: (3 * ia1 * v.X2) / (v.X2 + e), Ib: ia1 }
  }
  const D0 = dlg(v.X0),
    x0s = lin(0.05, 1.5, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          {
            x: x0s,
            y: x0s.map((x) => 3 / (v.X1 + v.X2 + x + 3 * v.Xf)),
            color: C.orange,
            label: 'single line–ground',
          },
          { x: x0s, y: x0s.map((x) => dlg(x).In), color: C.blue, label: 'double line–ground (neutral)' },
          { x: [0.05, 1.5], y: [I3, I3], color: C.red, label: 'three-phase' },
        ],
        opts: { xlabel: 'zero-sequence reactance X0 [pu]', ylabel: 'fault current [pu]', xr: [0.05, 1.5] },
        mark: [v.X0, Islg],
      },
    ])
  }
  return (
    <Lab2D
      title="Unsymmetrical faults from the sequence networks"
      sub="three-phase, single line-to-ground, line-to-line and double line-to-ground fault currents"
      draw={draw}
      readout={`I_{3\\phi}=${fmt(I3, 2)}\\ \\text{pu}\\ (${fmt((I3 * Ib) / 1000, 2)}\\ \\text{kA})\\quad I_{SLG}=\\dfrac{3}{X_1+X_2+X_0+3X_f}=${fmt(Islg, 2)}\\ \\text{pu}\\quad I_{LL}=${fmt(Ill, 2)}\\ \\text{pu}\\quad I_{n,DLG}=${fmt(D0.In, 2)}\\ \\text{pu}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="X1"
            label={'X_1'}
            name="positive-sequence reactance"
            def="Reactance up to the fault for balanced currents in normal phase order. It alone limits a bolted three-phase fault."
            min={0.05}
            max={0.5}
            step={0.01}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="X2"
            label={'X_2'}
            name="negative-sequence reactance"
            def="Reactance up to the fault for balanced currents in reverse phase order. It matters only in unsymmetrical faults."
            min={0.05}
            max={0.5}
            step={0.01}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="X0"
            label={'X_0'}
            name="zero-sequence reactance"
            def="Reactance for equal, in-phase currents in all three phases. It depends on earthing and matters only in earth faults."
            min={0.05}
            max={1.5}
            step={0.01}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="Xf"
            label={'X_f'}
            name="fault impedance"
            def="Impedance in the fault itself, taken here as a reactance. Zero is a direct, bolted fault."
            min={0}
            max={0.3}
            step={0.01}
            unit=" pu"
          />
          <Note>
            {
              'Sequence networks are connected at the fault point according to the fault type: three-phase uses the positive network only; single line-to-ground puts all three in series (current 3 Ia0); line-to-line connects positive and negative in parallel opposition; double line-to-ground connects negative and zero in parallel, in series with the positive. Prefault voltage 1 pu, base 100 MVA at 132 kV (437 A). The SLG current can exceed the three-phase value when X0 is smaller than X1: typical near a solidly grounded transformer. Reactances are taken as pure reactances for simplicity.'
            }
          </Note>
        </>
      }
    />
  )
}
