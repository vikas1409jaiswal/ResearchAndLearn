import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13SeriesComp() {
  const [v, set] = useVals({ V: 400, L: 1, Cc: 11.5, len: 300, k: 0 })
  const w = 2 * Math.PI * 50,
    Zc = Math.sqrt((v.L * 1e-3) / (v.Cc * 1e-9)),
    bl = w * Math.sqrt(v.L * 1e-3 * v.Cc * 1e-9) * v.len,
    Xl = Zc * Math.sin(bl),
    SIL = (v.V * v.V * 1e6) / Zc / 1e6
  const Pm = (kk: number) => (v.V * v.V * 1e6) / (Xl * (1 - kk)) / 1e6,
    ds = lin(0, 180, 120),
    Pd = (kk: number, d: number) => Pm(kk) * Math.sin((d * Math.PI) / 180),
    dsil = (Math.asin(Math.min(1, SIL / Pm(v.k))) * 180) / Math.PI
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ds, y: ds.map((d) => Pd(0, d)), color: C.blue, label: 'no compensation' },
          { x: ds, y: ds.map((d) => Pd(v.k, d)), color: C.orange, label: 'with compensation' },
          { x: [0, 180], y: [SIL, SIL], color: C.red, label: 'SIL' },
        ],
        opts: { xlabel: 'transmission angle δ [deg]', ylabel: 'power [MW]', xr: [0, 180] },
        mark: [dsil, SIL],
      },
    ])
  }
  return (
    <Lab2D
      title="Surge impedance loading and series compensation"
      sub="power transfer capability of a long line against its natural loading"
      draw={draw}
      readout={`Z_c=\\sqrt{L/C}=${fmt(Zc, 0)}\\ \\Omega\\quad SIL=\\dfrac{V^2}{Z_c}=${fmt(SIL, 0)}\\ \\text{MW}\\quad \\beta\\ell=${fmt((bl * 180) / Math.PI, 1)}^\\circ\\quad P_{max}=\\dfrac{V^2}{X_\\ell(1-k)}=${fmt(Pm(v.k), 0)}\\ \\text{MW}=${fmt(Pm(v.k) / SIL, 2)}\\ \\text{SIL}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="V"
            label={'V'}
            name="line voltage (L-L)"
            def="RMS voltage between two lines. The power that can be sent grows with its square."
            min={132}
            max={765}
            step={1}
            unit=" kV"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="inductance"
            def="Inductance of each phase for one kilometre of line."
            min={0.8}
            max={1.4}
            step={0.01}
            unit=" mH/km"
          />
          <Sl
            v={v}
            set={set}
            k="Cc"
            label={'C'}
            name="capacitance"
            def="Capacitance of each phase to neutral for one kilometre of line."
            min={8}
            max={14}
            step={0.1}
            unit=" nF/km"
          />
          <Sl
            v={v}
            set={set}
            k="len"
            label={'\\ell'}
            name="length"
            def="Length of the line. A longer line has more reactance and can carry less power."
            min={100}
            max={800}
            step={10}
            unit=" km"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label={'k'}
            name="series compensation"
            def="Fraction of the line reactance cancelled by series capacitors. It raises the maximum power."
            min={0}
            max={0.7}
            step={0.05}
            unit=""
          />
          <Note>
            {
              'The surge impedance Zc = sqrt(L/C) of an overhead line is about 250 to 400 ohms; the surge impedance loading SIL = V²/Zc is the load at which the reactive power produced by the line capacitance equals that absorbed by its inductance (flat voltage profile). The stability limit is P = V² sin δ/X, so a long line can carry only about 1 to 2 SIL. A series capacitor of reactance k times the line reactance raises Pmax by 1/(1 − k) (compensation of 30 to 70 % is typical, with subsynchronous-resonance issues). Equivalent line reactance Xl = Zc sin βℓ (lossless, 50 Hz).'
            }
          </Note>
        </>
      }
    />
  )
}
