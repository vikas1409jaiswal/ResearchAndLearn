import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Transformer() {
  const [v, set] = useVals({ S: 500, Pi: 1000, Pc: 3000, pf: 0.8, x: 1, Rp: 0.015, Xp: 0.05 })
  const eff = (xx: number) =>
      (100 * xx * v.S * 1000 * v.pf) / (xx * v.S * 1000 * v.pf + v.Pi + xx * xx * v.Pc),
    xs = lin(0.05, 1.3, 100),
    xm = Math.sqrt(v.Pi / v.Pc),
    ph = Math.acos(v.pf)
  const reg = (a: number) => 100 * v.x * (v.Rp * Math.cos(a) + v.Xp * Math.sin(a)),
    as = lin(-60, 60, 100)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: xs, y: xs.map(eff), color: C.orange, label: 'efficiency [%]' }],
        opts: { xlabel: 'load fraction x', ylabel: 'efficiency [%]', xr: [0.05, 1.3] },
        mark: [v.x, eff(v.x)],
      },
      {
        curves: [
          { x: as, y: as.map((d) => reg((d * Math.PI) / 180)), color: C.blue, label: 'regulation [%]' },
          { x: [-60, 60], y: [0, 0], color: C.axis, label: '' },
        ],
        opts: {
          xlabel: 'load angle φ [deg] (+ lagging, − leading)',
          ylabel: 'regulation [%]',
          xr: [-60, 60],
        },
        mark: [(ph * 180) / Math.PI, reg(ph)],
      },
    ])
  }
  return (
    <Lab2D
      title="Transformer efficiency and regulation"
      sub="maximum efficiency at the load where copper loss equals iron loss"
      draw={draw}
      readout={`\\eta=\\dfrac{xS\\,pf}{xS\\,pf+P_i+x^2P_c}=${fmt(eff(v.x), 2)}\\%\\quad x_{\\eta max}=\\sqrt{P_i/P_c}=${fmt(xm, 3)}\\quad \\eta_{max}=${fmt(eff(xm), 2)}\\%\\quad VR\\approx x(R\\cos\\varphi+X\\sin\\varphi)=${fmt(reg(ph), 2)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="S"
            label={'S'}
            name="rating"
            def="Apparent power the transformer can deliver continuously."
            min={100}
            max={5000}
            step={100}
            unit=" kVA"
          />
          <Sl
            v={v}
            set={set}
            k="Pi"
            label={'P_i'}
            name="iron loss"
            def="Loss in the core from hysteresis and eddy currents. It is present whenever the transformer is energised, at any load."
            min={200}
            max={3000}
            step={50}
            unit=" W"
          />
          <Sl
            v={v}
            set={set}
            k="Pc"
            label={'P_c'}
            name="full-load copper loss"
            def="Loss in the winding resistance at full load. It changes with the square of the load."
            min={500}
            max={8000}
            step={100}
            unit=" W"
          />
          <Sl
            v={v}
            set={set}
            k="pf"
            label={'pf'}
            name="load power factor (lagging)"
            def="Cosine of the angle by which the load current lags the voltage."
            min={0.5}
            max={1}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label={'x'}
            name="load fraction"
            def="Actual load divided by the rating: 1 is full load, and above 1 is an overload."
            min={0.1}
            max={1.2}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="Rp"
            label={'R_{eq}'}
            name="equivalent resistance"
            def="Resistance of both windings referred to one side. It is used for the voltage regulation."
            min={0.005}
            max={0.03}
            step={0.001}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="Xp"
            label={'X_{eq}'}
            name="equivalent reactance"
            def="Leakage reactance of both windings referred to one side. Its share of the voltage drop grows as the load current lags more."
            min={0.02}
            max={0.1}
            step={0.005}
            unit=" pu"
          />
          <Note>
            {
              'Efficiency is output over output plus iron (constant) and copper (proportional to load squared) losses. Differentiating gives the maximum at x = sqrt(Pi/Pc), where the two losses are equal. A distribution transformer is designed to peak near its average load (so Pi is small), a power transformer with a high load factor near full load. Voltage regulation (drop from no load to load) for a lagging load is about R cos φ + X sin φ per unit, and can be negative for a leading load: that is the Ferranti-like rise.'
            }
          </Note>
        </>
      }
    />
  )
}
