import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Isolated() {
  const [v, set] = useVals({ Vd: 48, n: 0.5, D: 0.4 })
  const fly = (d: number) => v.n * (d / (1 - d)),
    fw = (d: number) => v.n * d,
    Vof = fly(v.D) * v.Vd,
    Vow = fw(v.D) * v.Vd,
    Vdsf = v.Vd / (1 - v.D),
    ds = lin(0.1, 0.8, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ds, y: ds.map(fly), color: C.orange, label: 'flyback  n D/(1−D)' },
          {
            x: ds.filter((d) => d <= 0.5),
            y: ds.filter((d) => d <= 0.5).map(fw),
            color: C.blue,
            label: 'forward  n D (D ≤ 0.5)',
          },
        ],
        opts: { xlabel: 'duty ratio D', ylabel: 'Vo / Vd', xr: [0.1, 0.8] },
        mark: [v.D, fly(v.D)],
      },
      {
        curves: [
          { x: ds, y: ds.map((d) => v.Vd / (1 - d)), color: C.red, label: 'flyback switch stress [V]' },
          {
            x: ds.filter((d) => d <= 0.5),
            y: ds.filter((d) => d <= 0.5).map(() => 2 * v.Vd),
            color: C.green,
            label: 'forward switch stress 2Vd [V]',
          },
        ],
        opts: { xlabel: 'duty ratio D', ylabel: 'maximum switch voltage [V]', xr: [0.1, 0.8] },
        mark: [v.D, Vdsf],
      },
    ])
  }
  return (
    <Lab2D
      title="Isolated converters: flyback and forward"
      sub="transformer turns ratio, duty ratio and the voltage stress on the switch"
      draw={draw}
      readout={`\\text{flyback }\\dfrac{V_o}{V_d}=\\dfrac{N_2}{N_1}\\dfrac D{1-D}=${fmt(fly(v.D), 3)}\\ (V_o=${fmt(Vof, 1)}\\ \\text{V})\\quad \\text{forward }\\dfrac{V_o}{V_d}=\\dfrac{N_2}{N_1}D=${fmt(fw(v.D), 3)}\\ (V_o=${fmt(Vow, 1)}\\ \\text{V})\\quad V_{DS,fly}=\\dfrac{V_d}{1-D}=${fmt(Vdsf, 0)}\\ \\text{V}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vd"
            label={'V_d'}
            name="input voltage"
            def="Dc voltage applied to the transformer primary while the switch is on."
            min={12}
            max={400}
            step={4}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="turns ratio N2/N1"
            def="Secondary turns divided by primary turns. The output voltage is proportional to it."
            min={0.1}
            max={2}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="duty ratio"
            def="Fraction of each period for which the switch is on. In the flyback, a high value also raises the switch voltage."
            min={0.1}
            max={0.8}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'The flyback converter is a buck–boost with the inductor split into a coupled pair: the transformer stores energy while the switch is on and releases it to the output when it turns off, so its gain is n D/(1 − D) and the switch sees the input voltage plus the reflected output voltage. The forward converter is a transformer-isolated buck: gain n D, with a demagnetising winding that forces D below 0.5 so that the core resets, and a switch stress of twice the input voltage. Flyback suits low power, wide input ranges; forward suits higher power (a few hundred watts). Continuous conduction, ideal components.'
            }
          </Note>
        </>
      }
    />
  )
}
