import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Bearing() {
  const [v, set] = useVals({ C: 30, P: 5, n: 1500 })
  const L10 = (a: number, p: number) => (v.C / p) ** a,
    Hh = (a: number, p: number) => (L10(a, p) * 1e6) / (60 * v.n)
  const ps = lin(0.5, 30, 100),
    Lb = L10(3, v.P),
    Lr = L10(10 / 3, v.P)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ps, y: ps.map((p) => Math.log10(Hh(3, p))), color: C.blue, label: 'ball (a=3)' },
          { x: ps, y: ps.map((p) => Math.log10(Hh(10 / 3, p))), color: C.orange, label: 'roller (a=10/3)' },
        ],
        opts: { xlabel: 'load P [kN]', ylabel: 'log10 life [hours]', xr: [0.5, 30] },
        mark: [v.P, Math.log10(Hh(3, v.P))],
      },
    ])
  }
  return (
    <Lab2D
      title="Rolling-contact bearing life"
      sub="L10 life against load: the cube law for ball bearings, 10/3 for rollers"
      draw={draw}
      readout={`L_{10}=\\Big(\\dfrac CP\\Big)^a\\times10^6\\ \\text{rev}:\\ \\text{ball }${fmt(Lb, 1)}\\times10^6,\\ \\text{roller }${fmt(Lr, 1)}\\times10^6\\quad L_{10h}=${fmt(Hh(3, v.P), 0)}\\ \\text{h (ball)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="C"
            label={'C'}
            name="basic dynamic load rating"
            def="Load at which 90 % of a group of identical bearings survive one million revolutions. It comes from the catalogue."
            min={5}
            max={100}
            step={1}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="P"
            label={'P'}
            name="equivalent radial load"
            def="Constant radial load that would give the same life as the actual radial and axial loads together."
            min={0.5}
            max={30}
            step={0.5}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="shaft speed"
            def="Speed of the shaft. The life in revolutions does not depend on it, but the life in hours does."
            min={100}
            max={6000}
            step={100}
            unit=" rpm"
          />
          <Note>
            {
              'The rating life L10 is the number of revolutions that 90 % of a group of identical bearings survive (10 % fail). Life varies as the load ratio raised to 3 for ball bearings and 10/3 for roller bearings: halve the load and a ball bearing lasts eight times longer. Hours are L10 times one million divided by 60 n. For other reliabilities multiply by a life-adjustment factor (about 0.62 at 95 %). Combined radial and thrust load goes into P through the factors X and Y.'
            }
          </Note>
        </>
      }
    />
  )
}
