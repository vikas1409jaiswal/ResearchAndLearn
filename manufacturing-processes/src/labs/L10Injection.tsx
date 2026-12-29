import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Injection() {
  const [v, set] = useVals({ h: 3, al: 0.1, Ti: 230, Tw: 40, Tx: 90, A: 200, p: 50 })
  const tc = (hh: number) =>
      ((hh * hh) / (Math.PI * Math.PI * v.al)) * Math.log(((4 / Math.PI) * (v.Ti - v.Tw)) / (v.Tx - v.Tw)),
    t0 = tc(v.h),
    Fc = (v.p * v.A * 100) / 1000,
    hs = lin(1, 8, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: hs, y: hs.map(tc), color: C.orange, label: 'cooling time' }],
        opts: { xlabel: 'wall thickness h [mm]', ylabel: 'cooling time [s]', xr: [1, 8] },
        mark: [v.h, t0],
      },
    ])
  }
  return (
    <Lab2D
      title="Injection moulding: cooling time and clamping force"
      sub="cooling time grows with thickness squared; clamp force from projected area"
      draw={draw}
      readout={`t_c=\\dfrac{h^2}{\\pi^2\\alpha}\\ln\\Big[\\dfrac4\\pi\\dfrac{T_i-T_m}{T_x-T_m}\\Big]=${fmt(t0, 1)}\\ \\text{s}\\quad F_{clamp}=pA_p=${fmt(Fc, 0)}\\ \\text{kN}\\ (${fmt(Fc / 9.81, 0)}\\ \\text{t})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="h"
            label={'h'}
            name="wall thickness"
            def="Thickness of the moulded wall. Cooling time grows with its square."
            min={1}
            max={8}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="al"
            label={'\\alpha'}
            name="thermal diffusivity"
            def="Conductivity of the plastic divided by density times specific heat. A higher value cools faster."
            min={0.05}
            max={0.2}
            step={0.01}
            unit=" mm²/s"
          />
          <Sl
            v={v}
            set={set}
            k="Ti"
            label={'T_i'}
            name="melt temperature"
            def="Temperature of the molten plastic when it fills the mould."
            min={180}
            max={300}
            step={5}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="Tw"
            label={'T_m'}
            name="mould temperature"
            def="Temperature of the mould wall. A colder mould shortens the cooling time."
            min={20}
            max={80}
            step={5}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="Tx"
            label={'T_x'}
            name="ejection temperature"
            def="Temperature at the middle of the wall when the part is stiff enough to be pushed out."
            min={70}
            max={120}
            step={5}
            unit=" °C"
          />
          <Sl
            v={v}
            set={set}
            k="A"
            label={'A_p'}
            name="projected area"
            def="Area of the part seen along the clamping direction. Pressure on it pushes the mould open."
            min={50}
            max={1000}
            step={10}
            unit=" cm²"
          />
          <Sl
            v={v}
            set={set}
            k="p"
            label={'p'}
            name="cavity pressure"
            def="Average pressure of the melt inside the mould. The clamp must hold the mould shut against it."
            min={20}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Note>
            {
              'Cooling normally takes most of the cycle. For a plate cooled from both faces the first-term conduction solution gives t = h²/(π² α) ln[(4/π)(Ti − Tm)/(Tx − Tm)]: doubling the wall thickness quadruples the cooling time, so design with thin, uniform walls. The clamp force must exceed the force from the melt pressure on the projected area (plus a margin), otherwise flash appears. Cooling cannot be accelerated without limit: low mould temperature gives faster cooling but can freeze the melt before it fills.'
            }
          </Note>
        </>
      }
    />
  )
}
