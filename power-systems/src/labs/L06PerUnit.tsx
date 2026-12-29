import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06PerUnit() {
  const [v, set] = useVals({ Zold: 0.2, So: 100, Vo: 13.8, Sn: 50, Vn: 13.2 })
  const Zb = (Vo: number, So: number) => (Vo * Vo) / So,
    Zohm = v.Zold * Zb(v.Vo, v.So),
    Znew = v.Zold * (v.Sn / v.So) * (v.Vo / v.Vn) ** 2,
    Sns = lin(10, 500, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          {
            x: Sns,
            y: Sns.map((s) => v.Zold * (s / v.So) * (v.Vo / v.Vn) ** 2),
            color: C.orange,
            label: 'Zpu on new base',
          },
        ],
        opts: { xlabel: 'new base MVA', ylabel: 'impedance [pu]', xr: [10, 500] },
        mark: [v.Sn, Znew],
      },
    ])
  }
  return (
    <Lab2D
      title="Per-unit system and change of base"
      sub="normalise impedances so that a whole network shares one set of bases"
      draw={draw}
      readout={`Z_{base}=\\dfrac{V_b^2}{S_b}=${fmt(Zb(v.Vo, v.So), 3)}\\ \\Omega\\quad Z=${fmt(Zohm, 3)}\\ \\Omega\\quad Z_{pu,new}=Z_{pu,old}\\dfrac{S_{new}}{S_{old}}\\Big(\\dfrac{V_{old}}{V_{new}}\\Big)^2=${fmt(Znew, 4)}\\ \\text{pu}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Zold"
            label={'Z_{pu,old}'}
            name="impedance on old base"
            def="Per-unit impedance given on the equipment's own ratings, as on a nameplate."
            min={0.05}
            max={0.5}
            step={0.01}
            unit=" pu"
          />
          <Sl
            v={v}
            set={set}
            k="So"
            label={'S_{old}'}
            name="old base MVA"
            def="Power base on which the given value was calculated, usually the rating of the equipment."
            min={10}
            max={500}
            step={10}
            unit=" MVA"
          />
          <Sl
            v={v}
            set={set}
            k="Vo"
            label={'V_{old}'}
            name="old base voltage"
            def="Voltage base on which the given value was calculated."
            min={10}
            max={30}
            step={0.1}
            unit=" kV"
          />
          <Sl
            v={v}
            set={set}
            k="Sn"
            label={'S_{new}'}
            name="new base MVA"
            def="Power base chosen for the whole system. The new per-unit impedance is proportional to it."
            min={10}
            max={500}
            step={10}
            unit=" MVA"
          />
          <Sl
            v={v}
            set={set}
            k="Vn"
            label={'V_{new}'}
            name="new base voltage"
            def="Voltage base chosen for this part of the system. The new per-unit impedance falls with its square."
            min={10}
            max={30}
            step={0.1}
            unit=" kV"
          />
          <Note>
            {
              'The per-unit value of any quantity is its actual value divided by its base. Pick one base power for the whole system and one base voltage per voltage level (related by the transformer ratios): then ideal transformers disappear from the diagram and all quantities are of the order of 1. Z_base = V_base²/S_base. When a machine nameplate impedance is quoted on its own rating, convert it to the system base with the formula shown: pu impedance scales directly with the base power and inversely with the square of the base voltage.'
            }
          </Note>
        </>
      }
    />
  )
}
