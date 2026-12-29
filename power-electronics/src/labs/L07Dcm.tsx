import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07Dcm() {
  const [v, set] = useVals({ D: 0.4, L: 50, R: 20, fs: 50, Vd: 24 })
  const Kp = (2 * v.L * 1e-6 * v.fs * 1e3) / v.R,
    Kcrit = 1 - v.D,
    ccm = Kp >= Kcrit
  const gain = (d: number) => (Kp >= 1 - d ? d : 2 / (1 + Math.sqrt(1 + (4 * Kp) / (d * d)))),
    ds = lin(0.05, 0.95, 90),
    Vo = gain(v.D) * v.Vd
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ds, y: ds.map(gain), color: C.orange, label: 'Vo/Vd (this K)' },
          { x: ds, y: ds, color: C.axis, label: 'CCM: Vo/Vd = D' },
        ],
        opts: { xlabel: 'duty ratio D', ylabel: 'voltage gain', xr: [0.05, 0.95], yr: [0, 1] },
        mark: [v.D, gain(v.D)],
      },
    ])
  }
  return (
    <Lab2D
      title="Buck converter: continuous and discontinuous conduction"
      sub="light load or a small inductor makes the inductor current touch zero and the gain rise above D"
      draw={draw}
      readout={`K=\\dfrac{2L}{RT_s}=${fmt(Kp, 3)}\\quad K_{crit}=1-D=${fmt(Kcrit, 2)}\\quad ${ccm ? '\\\\text{CCM: }V_o=DV_d' : '\\\\text{DCM: }\\\\dfrac{V_o}{V_d}=\\\\dfrac{2}{1+\\\\sqrt{1+4K/D^2}}'}\\quad V_o=${fmt(Vo, 2)}\\ \\text{V}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="duty ratio"
            def="Fraction of each switching period for which the switch is on."
            min={0.1}
            max={0.9}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="inductance"
            def="Inductance of the output filter. A small one lets the current fall to zero in every period."
            min={10}
            max={500}
            step={10}
            unit=" µH"
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label={'R'}
            name="load resistance"
            def="Resistance of the load. A high resistance is a light load, which leads to discontinuous conduction."
            min={1}
            max={50}
            step={1}
            unit=" Ω"
          />
          <Sl
            v={v}
            set={set}
            k="fs"
            label={'f_s'}
            name="switching frequency"
            def="Switching periods each second. A higher frequency reduces the current ripple."
            min={10}
            max={200}
            step={5}
            unit=" kHz"
          />
          <Sl
            v={v}
            set={set}
            k="Vd"
            label={'V_d'}
            name="input voltage"
            def="Dc voltage at the input of the converter."
            min={10}
            max={100}
            step={1}
            unit=" V"
          />
          <Note>
            {
              'In continuous conduction the buck gain is simply D and independent of the load. When the load current is below half the inductor ripple the current reaches zero before the switch turns on again (discontinuous mode): the output rises above DVd as the load is reduced because there is a third interval in which neither switch conducts. The boundary is K = 2L/(R T) = 1 − D. Designers either keep the inductor large enough for CCM at the minimum load, or use a feedback loop to adjust D in DCM, which makes the control gain depend on the load.'
            }
          </Note>
        </>
      }
    />
  )
}
