import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10NOx() {
  const [v, set] = useVals({ T: 2500, tm: 1, lam: 1 })
  const rate = (T: number) => Math.exp(-69090 / T + 69090 / 2500) * Math.sqrt(2500 / T),
    r0 = rate(v.T),
    Ts = lin(1800, 2900, 100),
    acc = r0 * v.tm
  const win = (l: number, w: number, c: number) => 100 * Math.exp(-(((l - c) / w) ** 2)),
    ls = lin(0.9, 1.1, 100),
    eNO = (l: number) => win(l, 0.012, 0.995) + (l < 1 ? 0 : 0),
    eCO = (l: number) =>
      Math.min(99, win(l, 0.022, 1.005) + (l > 1 ? 40 * Math.exp(-((l - 1.005) / 0.03)) : 0))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: Ts, y: Ts.map((t) => Math.log10(rate(t))), color: C.red, label: 'log10 relative rate' },
        ],
        opts: {
          xlabel: 'burned-gas temperature [K]',
          ylabel: 'log10 (rate / rate at 2500 K)',
          xr: [1800, 2900],
        },
        mark: [v.T, Math.log10(r0)],
      },
      {
        curves: [
          { x: ls, y: ls.map(eNO), color: C.blue, label: 'NOx conversion (schematic)' },
          { x: ls, y: ls.map(eCO), color: C.green, label: 'CO / HC conversion (schematic)' },
        ],
        opts: { xlabel: 'excess air ratio λ', ylabel: 'conversion [%]', xr: [0.9, 1.1], yr: [0, 100] },
        mark: [v.lam, eNO(v.lam)],
      },
    ])
  }
  return (
    <Lab2D
      title="Pollutant formation: thermal NO and the three-way catalyst"
      sub="Zeldovich NO formation rate against burned-gas temperature; catalyst conversion window"
      draw={draw}
      readout={`\\dfrac{d[NO]}{dt}\\propto\\dfrac{1}{\\sqrt T}e^{-69090/T}\\quad \\text{rate}/\\text{rate}_{2500}=${fmt(r0, 3)}\\quad \\text{relative NO after }t:\\ ${fmt(acc, 2)}\\quad \\text{NOx conversion}\\approx${fmt(eNO(v.lam), 0)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="T"
            label={'T_b'}
            name="burned-gas temperature"
            def="Temperature of the gas behind the flame. The formation rate of NO rises very steeply with it."
            min={1800}
            max={2900}
            step={20}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="tm"
            label={'t'}
            name="residence time at temperature"
            def="Time the burned gas stays at this temperature. The NO formed grows with it, until equilibrium is approached."
            min={0.2}
            max={5}
            step={0.1}
            unit=" ms"
          />
          <Sl
            v={v}
            set={set}
            k="lam"
            label={'\\lambda'}
            name="excess air ratio"
            def="Actual air–fuel ratio divided by the stoichiometric one. The three-way catalyst works well only in a narrow band around 1."
            min={0.9}
            max={1.1}
            step={0.005}
            unit=""
          />
          <Note>
            {
              'Thermal NO forms by the extended Zeldovich mechanism: N2 + O to NO + N and N + O2 to NO + O, strongly temperature dependent because of the large activation energy. Taking the equilibrium O-atom concentration into account, the effective activation temperature is about 69,000 K: NO formation rises about ten-fold for a 200 K rise near 2500 K, so retarding the spark, exhaust gas recirculation (lower flame temperature) and shorter residence time cut NOx. The right plot is a schematic of the narrow window λ ≈ 1 where a three-way catalyst converts NOx, CO and HC together; the left curve uses only the temperature dependence, with the O and N2 concentrations folded into the reference level.'
            }
          </Note>
        </>
      }
    />
  )
}
