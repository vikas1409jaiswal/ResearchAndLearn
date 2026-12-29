import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09Thermal() {
  const [v, set] = useVals({ Vd: 400, I: 10, D: 0.5, Rds: 100, ts: 50, f: 100, th: 2, Ta: 40 })
  const Pc = v.I * v.I * v.D * (v.Rds / 1000),
    Ps = (n: number) => 0.5 * v.Vd * v.I * v.ts * 1e-9 * n * 1e3,
    Pt = Pc + Ps(v.f),
    Tj = v.Ta + Pt * v.th,
    Pout = v.Vd * v.I * v.D,
    fs = lin(10, 500, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: fs, y: fs.map(() => Pc), color: C.blue, label: 'conduction' },
          { x: fs, y: fs.map(Ps), color: C.orange, label: 'switching' },
          { x: fs, y: fs.map((n) => Pc + Ps(n)), color: C.red, label: 'total' },
        ],
        opts: { xlabel: 'switching frequency [kHz]', ylabel: 'loss [W]', xr: [10, 500] },
        mark: [v.f, Pt],
      },
      {
        curves: [
          { x: fs, y: fs.map((n) => v.Ta + (Pc + Ps(n)) * v.th), color: C.red, label: 'Tj [°C]' },
          { x: [10, 500], y: [150, 150], color: C.axis, label: 'limit 150 °C' },
        ],
        opts: { xlabel: 'switching frequency [kHz]', ylabel: 'junction temperature [°C]', xr: [10, 500] },
        mark: [v.f, Tj],
      },
    ])
  }
  return (
    <Lab2D
      title="Switch losses and junction temperature"
      sub="conduction and switching losses of a MOSFET; the thermal-resistance chain"
      draw={draw}
      readout={`P_{cond}=I^2D\\,R_{ds}=${fmt(Pc, 2)}\\ \\text{W}\\quad P_{sw}=\\tfrac12V_dIt_{sw}f_s=${fmt(Ps(v.f), 2)}\\ \\text{W}\\quad T_j=T_a+P\\theta=${fmt(Tj, 0)}\\ ^\\circ\\text{C}${Tj > 150 ? '\\\\ \\\\text{(OVER LIMIT)}' : ''}\\quad \\dfrac{P_{loss}}{P_{sw,throughput}}=${fmt((100 * Pt) / Pout, 2)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vd"
            label={'V_d'}
            name="blocking voltage"
            def="Voltage across the transistor when it is off. Switching loss is proportional to it."
            min={50}
            max={600}
            step={10}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="I"
            label={'I'}
            name="switched current"
            def="Current through the transistor when it is on. Conduction loss grows with its square."
            min={1}
            max={50}
            step={1}
            unit=" A"
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="duty ratio"
            def="Fraction of each period for which the transistor conducts."
            min={0.1}
            max={0.9}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="Rds"
            label={'R_{ds(on)}'}
            name="on-state resistance"
            def="Resistance between drain and source when the MOSFET is fully on."
            min={10}
            max={500}
            step={10}
            unit=" mΩ"
          />
          <Sl
            v={v}
            set={set}
            k="ts"
            label={'t_{sw}'}
            name="rise + fall time"
            def="Total time per period in which voltage and current overlap, at turn-on and turn-off."
            min={10}
            max={200}
            step={5}
            unit=" ns"
          />
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f_s'}
            name="switching frequency"
            def="Switching periods each second. Switching loss is proportional to it; conduction loss does not change."
            min={10}
            max={500}
            step={10}
            unit=" kHz"
          />
          <Sl
            v={v}
            set={set}
            k="th"
            label={'\\theta_{ja}'}
            name="total thermal resistance"
            def="Temperature rise of the junction above ambient for each watt of loss. A better heat sink lowers it."
            min={0.5}
            max={5}
            step={0.1}
            unit=" K/W"
          />
          <Sl
            v={v}
            set={set}
            k="Ta"
            label={'T_a'}
            name="ambient temperature"
            def="Temperature of the air around the heat sink. The junction temperature starts from here."
            min={20}
            max={70}
            step={5}
            unit=" °C"
          />
          <Note>
            {
              'In a hard-switched converter the transistor carries the full current while the voltage is still high at each transition; the overlap loss is about ½ Vd I (tr + tf) per cycle, so it grows linearly with the switching frequency, while the conduction loss is I²Rds times the duty. High frequency shrinks the magnetics but heats the switch. The junction temperature follows the steady-state thermal chain Tj = Ta + P (θjc + θcs + θsa): keep it below 125 to 150 °C by a bigger heat sink, a faster device or soft-switching. Gate-drive loss and diode recovery losses are ignored here.'
            }
          </Note>
        </>
      }
    />
  )
}
