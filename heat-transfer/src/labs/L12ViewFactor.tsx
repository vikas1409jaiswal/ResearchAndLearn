import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12ViewFactor() {
  const [v, set] = useVals({ r1: 50, r2: 50, d: 50, T1: 800, T2: 300 })
  const F = (r1: number, r2: number, d: number) => {
    const R1 = r1 / d,
      R2 = r2 / d,
      S = 1 + (1 + R2 * R2) / (R1 * R1)
    return 0.5 * (S - Math.sqrt(S * S - 4 * (R2 / R1) ** 2))
  }
  const F12 = F(v.r1, v.r2, v.d),
    A1 = Math.PI * (v.r1 / 1000) ** 2,
    sg = 5.67e-8,
    q = A1 * F12 * sg * (v.T1 ** 4 - v.T2 ** 4),
    F21 = (F12 * v.r1 * v.r1) / (v.r2 * v.r2)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ds = lin(10, 300, 100)
    plots(g, W, H, [
      {
        curves: [{ x: ds, y: ds.map((d) => F(v.r1, v.r2, d)), color: C.blue, label: 'F₁₂' }],
        opts: { xlabel: 'separation d [mm]', ylabel: 'view factor F12', xr: [10, 300], yr: [0, 1] },
        mark: [v.d, F12],
      },
    ])
  }
  return (
    <Lab2D
      title="View factor and radiation between two coaxial disks"
      sub="geometry decides how much of what one surface emits is intercepted by the other"
      draw={draw}
      readout={`F_{12}=${fmt(F12, 3)}\\quad A_1F_{12}=A_2F_{21}\\Rightarrow F_{21}=${fmt(F21, 3)}\\quad q_{12}=A_1F_{12}\\sigma(T_1^4-T_2^4)=${fmt(q, 1)}\\ \\text{W}\\ (\\text{black})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r1"
            label={'r_1'}
            name="disk 1 radius"
            def="Radius of the disk that emits the radiation counted by F₁₂."
            min={10}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="r2"
            label={'r_2'}
            name="disk 2 radius"
            def="Radius of the disk that receives it. A larger disk intercepts a larger share."
            min={10}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="separation"
            def="Distance between the two parallel disks. The view factor falls as they move apart."
            min={20}
            max={300}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="T1"
            label={'T_1'}
            name="disk 1 temperature"
            def="Absolute temperature of disk 1, taken as a black surface. It emits in proportion to the fourth power of this."
            min={400}
            max={1200}
            step={50}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="T2"
            label={'T_2'}
            name="disk 2 temperature"
            def="Absolute temperature of disk 2, taken as a black surface. It sends radiation back, which reduces the net exchange."
            min={300}
            max={600}
            step={25}
            unit=" K"
          />
          <Note>
            {
              'The view factor F12 is the fraction of the radiation leaving surface 1 that strikes surface 2. It depends only on geometry. Reciprocity A1 F12 = A2 F21 lets you get the other one; summation (all F from one surface add to 1 in an enclosure) closes the budget. For black surfaces the net exchange is A1 F12 sigma (T1^4 − T2^4). Move the disks apart: F12 falls toward zero; make disk 2 much larger and F12 tends toward 1.'
            }
          </Note>
        </>
      }
    />
  )
}
