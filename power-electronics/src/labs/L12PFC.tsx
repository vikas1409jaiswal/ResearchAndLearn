import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12PFC() {
  const [v, set] = useVals({ Vr: 230, Vo: 400, P: 1000, L: 500, fs: 65 })
  const Vp = v.Vr * Math.SQRT2,
    Ip = (2 * v.P) / Vp,
    ths = lin(0, 180, 120),
    dut = (t: number) => 1 - (Vp * Math.sin((t * Math.PI) / 180)) / v.Vo,
    rip = (t: number) => (Vp * Math.sin((t * Math.PI) / 180) * dut(t)) / (v.L * 1e-6 * v.fs * 1e3)
  const dImax = v.Vo / (4 * v.L * 1e-6 * v.fs * 1e3),
    Lreq = (v.Vo / (4 * v.fs * 1e3 * 0.2 * Ip)) * 1e6
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: ths, y: ths.map(dut), color: C.blue, label: 'duty ratio D(θ)' }],
        opts: { xlabel: 'line angle θ [deg]', ylabel: 'duty ratio', xr: [0, 180], yr: [0, 1] },
      },
      {
        curves: [
          {
            x: ths,
            y: ths.map((t) => Ip * Math.sin((t * Math.PI) / 180)),
            color: C.orange,
            label: 'average input current [A]',
          },
          { x: ths, y: ths.map(rip), color: C.red, label: 'inductor ripple, peak-to-peak [A]' },
        ],
        opts: { xlabel: 'line angle θ [deg]', ylabel: 'current [A]', xr: [0, 180] },
      },
    ])
  }
  return (
    <Lab2D
      title="Boost power-factor-correction stage"
      sub="forcing the input current to follow the voltage: duty ratio and inductor ripple over the half-cycle"
      draw={draw}
      readout={`D(\\theta)=1-\\dfrac{|v_{in}|}{V_o}\\quad \\hat I=\\dfrac{2P}{\\hat V}=${fmt(Ip, 2)}\\ \\text{A}\\quad \\Delta I_{max}=\\dfrac{V_o}{4Lf_s}=${fmt(dImax, 2)}\\ \\text{A (}${fmt((100 * dImax) / Ip, 0)}\\%\\ \\text{of peak)}\\quad L_{20\\%}\\approx${fmt(Lreq, 0)}\\ \\mu\\text{H}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vr"
            label={'V_{rms}'}
            name="ac input voltage"
            def="RMS voltage of the mains. At a low voltage the same power needs more current."
            min={85}
            max={265}
            step={5}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="Vo"
            label={'V_o'}
            name="output voltage"
            def="Dc voltage after the boost stage. It must stay above the peak of the mains."
            min={380}
            max={450}
            step={5}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="P"
            label={'P'}
            name="power"
            def="Power drawn from the mains. The peak input current is proportional to it."
            min={100}
            max={3000}
            step={100}
            unit=" W"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="boost inductance"
            def="Inductance of the boost inductor. A larger one reduces the current ripple."
            min={100}
            max={2000}
            step={50}
            unit=" µH"
          />
          <Sl
            v={v}
            set={set}
            k="fs"
            label={'f_s'}
            name="switching frequency"
            def="Switching periods each second. A higher frequency reduces the ripple, so a smaller inductor is enough."
            min={20}
            max={200}
            step={5}
            unit=" kHz"
          />
          <Note>
            {
              'A boost converter fed by the rectified mains is controlled so that the average inductor current follows a sine wave in phase with the input voltage: the load looks resistive (power factor near 1, low THD). The duty ratio follows the boost law D = 1 − vin/Vo through the half cycle, falling to near zero at the voltage peak. The inductor ripple ΔI = vin D/(L fs) is largest where vin = Vo/2, at ΔI = Vo/(4 L fs). Choose L for a ripple of about 20 % of the peak current at that point. The outer loop holds Vo constant, and the output ripple at twice the line frequency is absorbed by the bulk capacitor.'
            }
          </Note>
        </>
      }
    />
  )
}
