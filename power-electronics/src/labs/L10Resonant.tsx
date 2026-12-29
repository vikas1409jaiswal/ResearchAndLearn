import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Resonant() {
  const [v, set] = useVals({ L: 50, Cr: 100, R: 10, fs: 90 })
  const f0 = 1 / (2 * Math.PI * Math.sqrt(v.L * 1e-6 * v.Cr * 1e-9)) / 1e3,
    Z0 = Math.sqrt((v.L * 1e-6) / (v.Cr * 1e-9)),
    Q = Z0 / v.R,
    x0 = v.fs / f0
  const H1 = (x: number, q: number) => 1 / Math.sqrt(1 + q * q * (x - 1 / x) ** 2),
    xs = lin(0.3, 2.5, 150)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map((x) => H1(x, Q * 0.5)), color: C.green, label: 'Q/2' },
          { x: xs, y: xs.map((x) => H1(x, Q)), color: C.orange, label: 'Q (this load)' },
          { x: xs, y: xs.map((x) => H1(x, Q * 2)), color: C.red, label: '2Q' },
        ],
        opts: { xlabel: 'normalised frequency fs/f0', ylabel: 'gain |Vo/Vin|', xr: [0.3, 2.5], yr: [0, 1.1] },
        mark: [x0, H1(x0, Q)],
      },
    ])
  }
  return (
    <Lab2D
      title="Series-resonant converter gain"
      sub="frequency-controlled output: gain against normalised frequency for different loads"
      draw={draw}
      readout={`f_0=\\dfrac1{2\\pi\\sqrt{LC}}=${fmt(f0, 1)}\\ \\text{kHz}\\quad Z_0=\\sqrt{L/C}=${fmt(Z0, 1)}\\ \\Omega\\quad Q=\\dfrac{Z_0}R=${fmt(Q, 2)}\\quad \\dfrac{V_o}{V_{in}}=\\dfrac{1}{\\sqrt{1+Q^2(f_s/f_0-f_0/f_s)^2}}=${fmt(H1(x0, Q), 3)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L'}
            name="resonant inductor"
            def="Inductance in series with the load. With the capacitor it sets the resonant frequency."
            min={10}
            max={200}
            step={5}
            unit=" µH"
          />
          <Sl
            v={v}
            set={set}
            k="Cr"
            label={'C'}
            name="resonant capacitor"
            def="Capacitance in series with the load. With the inductor it sets the resonant frequency."
            min={10}
            max={500}
            step={10}
            unit=" nF"
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label={'R'}
            name="load"
            def="Load resistance seen by the resonant circuit. A lower one gives a higher Q and a sharper peak."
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
            def="Frequency at which the bridge drives the resonant circuit. The gain is highest at resonance."
            min={20}
            max={200}
            step={1}
            unit=" kHz"
          />
          <Note>
            {
              'In a series-resonant converter the switch bridge drives a series L–C and the load; at the resonant frequency the reactances cancel and the gain is one (first-harmonic approximation). Moving the switching frequency above resonance reduces the output (the control method) and keeps the current lagging the voltage, which allows zero-voltage turn-on of the switches: low switching loss, high frequency operation. Higher Q (heavier load, higher Z0) gives a sharper curve. The sinusoidal current also lowers EMI.'
            }
          </Note>
        </>
      }
    />
  )
}
