import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06ThreePhase() {
  const [v, set] = useVals({ VL: 400, al: 30, Ls: 0.5, Id: 50 })
  const w = 2 * Math.PI * 50,
    Vdo = ((3 * Math.SQRT2) / Math.PI) * v.VL,
    Rc = (3 * w * v.Ls * 1e-3) / Math.PI,
    a = (v.al * Math.PI) / 180
  const kk = (id: number) => (2 * w * v.Ls * 1e-3 * id) / (Math.SQRT2 * v.VL),
    Vd = (al: number, id: number) => Vdo * Math.cos(al) - Rc * id
  const uov = (al: number, id: number) => {
      const c = Math.cos(al) - kk(id)
      return c < -1 ? NaN : Math.acos(c) - al
    },
    u0 = uov(a, v.Id),
    als = lin(0, 150, 150),
    ids = lin(1, 150, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [0, 30, 60].map((d, i) => ({
          x: ids,
          y: ids.map((x) => Vd((d * Math.PI) / 180, x)),
          color: [C.blue, C.green, C.orange][i],
          label: 'α = ' + d + '°',
        })),
        opts: { xlabel: 'dc current Id [A]', ylabel: 'average dc voltage [V]', xr: [1, 150] },
        mark: [v.Id, Vd(a, v.Id)],
      },
      {
        curves: [
          { x: als, y: als.map((d) => Vd((d * Math.PI) / 180, v.Id)), color: C.red, label: 'Vd(α)' },
          { x: [0, 150], y: [0, 0], color: C.axis, label: '' },
        ],
        opts: { xlabel: 'firing angle α [deg]', ylabel: 'average dc voltage [V]', xr: [0, 150] },
        mark: [v.al, Vd(a, v.Id)],
      },
    ])
  }
  return (
    <Lab2D
      title="Three-phase controlled rectifier with commutation overlap"
      sub="average output voltage, the effect of source inductance and inversion"
      draw={draw}
      readout={`V_{d0}=\\dfrac{3\\sqrt2}{\\pi}V_{LL}=${fmt(Vdo, 0)}\\ \\text{V}\\quad V_d=V_{d0}\\cos\\alpha-\\dfrac{3\\omega L_s}\\pi I_d=${fmt(Vd(a, v.Id), 0)}\\ \\text{V}\\quad u=${fmt((u0 * 180) / Math.PI, 1)}^\\circ\\ \\ (\\cos\\alpha-\\cos(\\alpha+u)=\\tfrac{2\\omega L_sI_d}{\\sqrt2V_{LL}})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="VL"
            label={'V_{LL}'}
            name="line voltage (rms)"
            def="RMS voltage between two supply lines. The average dc voltage is up to 1.35 times this."
            min={200}
            max={700}
            step={10}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="al"
            label={'\\alpha'}
            name="firing angle"
            def="Delay in firing each thyristor after the point where a diode would start to conduct. Beyond 90° the converter can invert."
            min={0}
            max={150}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="Ls"
            label={'L_s'}
            name="source inductance per phase"
            def="Inductance of the supply in each line. It slows commutation, which reduces the dc voltage."
            min={0.05}
            max={3}
            step={0.05}
            unit=" mH"
          />
          <Sl
            v={v}
            set={set}
            k="Id"
            label={'I_d'}
            name="dc current"
            def="Steady current on the dc side. A larger current makes the commutation overlap longer."
            min={1}
            max={150}
            step={1}
            unit=" A"
          />
          <Note>
            {
              'The ideal six-pulse bridge gives Vd = 1.35 V_LL cos α, falling to zero at 90°, then negative: the converter inverts (power flows back to the ac side) when the dc side has a source that drives current in the same direction. Source inductance prevents instantaneous current transfer between phases: during the overlap angle u two devices conduct together and the output loses 3ωLs Id/π, an equivalent resistance without any dissipation. In inversion the overlap eats into the extinction angle: the firing angle must stay below about 150° or the converter fails to commutate.'
            }
          </Note>
        </>
      }
    />
  )
}
