import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L05Drawing() {
  const [v, set] = useVals({ Db: 140, Dp: 75, t: 1.5, UTS: 300 })
  const DR = v.Db / v.Dp,
    red = 1 - v.Dp / v.Db,
    Fd = (db: number) => (Math.PI * v.Dp * v.t * v.UTS * (db / v.Dp - 0.7)) / 1000,
    ok = DR <= 2.0,
    dbs = lin(1.1 * v.Dp, 2.3 * v.Dp, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: dbs, y: dbs.map(Fd), color: C.orange, label: 'draw force' }],
        opts: { xlabel: 'blank diameter Db [mm]', ylabel: 'punch force [kN]', xr: [1.1 * v.Dp, 2.3 * v.Dp] },
        mark: [v.Db, Fd(v.Db)],
      },
      {
        curves: [
          { x: [1.1 * v.Dp, 2.3 * v.Dp], y: [2, 2], color: C.red, label: 'LDR = 2' },
          { x: [1.1 * v.Dp, 2.3 * v.Dp], y: [1.1, 2.3], color: C.blue, label: 'Db/Dp' },
        ],
        opts: {
          xlabel: 'blank diameter Db [mm]',
          ylabel: 'drawing ratio',
          xr: [1.1 * v.Dp, 2.3 * v.Dp],
          yr: [1, 2.5],
        },
      },
    ])
  }
  return (
    <Lab2D
      title="Deep drawing of a cup"
      sub="drawing ratio, reduction and punch force; the limiting drawing ratio is about 2"
      draw={draw}
      readout={`DR=\\dfrac{D_b}{D_p}=${fmt(DR, 2)}\\quad r=1-\\dfrac1{DR}=${fmt(red, 3)}\\quad F=\\pi D_ptS_{ut}\\Big(DR-0.7\\Big)=${fmt(Fd(v.Db), 1)}\\ \\text{kN}\\quad ${ok ? '\\\\text{feasible (DR}\\\\le2\\\\text{)}' : '\\\\text{TOO DEEP: will tear}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Db"
            label={'D_b'}
            name="blank diameter"
            def="Diameter of the flat sheet disc before drawing. A larger blank makes a deeper cup."
            min={80}
            max={200}
            step={2}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="Dp"
            label={'D_p'}
            name="punch diameter"
            def="Diameter of the punch, which sets the inside diameter of the cup."
            min={40}
            max={120}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="t"
            label={'t'}
            name="sheet thickness"
            def="Thickness of the sheet. The punch force is proportional to it."
            min={0.5}
            max={4}
            step={0.1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="UTS"
            label={'S_{ut}'}
            name="tensile strength"
            def="Highest stress the sheet carries in a tension test. The punch force is proportional to it."
            min={200}
            max={700}
            step={10}
            unit=" MPa"
          />
          <Note>
            {
              'In deep drawing a flat blank is pulled into a die by a punch; the flange must shrink in circumference, so the material thickens and wrinkles unless a blankholder is used. The drawing ratio DR = Db/Dp is limited to about 2.0 (reduction 50 %), beyond which the cup wall at the punch corner tears: draw in stages (redrawing) for deeper parts. The punch force F ≈ π Dp t Sut (DR − 0.7) includes friction and bending, but not the blankholder force (about one third of F).'
            }
          </Note>
        </>
      }
    />
  )
}
