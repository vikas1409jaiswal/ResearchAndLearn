import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Weld() {
  const [v, set] = useVals({ h: 6, d: 100, b: 60, F: 10, e: 120, ta: 120 })
  const tmax = (h: number) => {
    const A = 1.414 * h * v.d,
      J = (0.707 * h * (v.d * (3 * v.b * v.b + v.d * v.d))) / 6,
      M = v.F * 1000 * v.e
    let best = 0
    for (const [sx, sy] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = (sx * v.b) / 2,
        y = (sy * v.d) / 2
      const tx = (M / J) * y,
        ty = -(M / J) * x - (v.F * 1000) / A
      best = Math.max(best, Math.hypot(tx, ty))
    }
    return best
  }
  const A0 = 1.414 * v.h * v.d,
    tp = (v.F * 1000) / A0,
    tm = tmax(v.h),
    nn = v.ta / tm,
    hreq = (tm * v.h) / v.ta
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const hs = lin(3, 12, 60)
    plots(g, W, H, [
      {
        curves: [
          { x: hs, y: hs.map(tmax), color: C.orange, label: 'τmax(h)' },
          { x: [3, 12], y: [v.ta, v.ta], color: C.red, label: 'allowable' },
        ],
        opts: {
          xlabel: 'weld leg size h [mm]',
          ylabel: 'maximum shear stress [MPa]',
          xr: [3, 12],
          yr: [0, Math.max(2 * v.ta, tmax(3) * 1.05)],
        },
        mark: [v.h, tm],
      },
    ])
  }
  return (
    <Lab2D
      title="Eccentrically loaded fillet welds"
      sub="primary shear F/A plus secondary shear from the moment, worst corner"
      draw={draw}
      readout={`\\tau'=\\dfrac{F}{1.414hd}=${fmt(tp, 1)}\\ \\text{MPa}\\quad J=0.707h\\dfrac{d(3b^2+d^2)}6\\quad \\tau_{max}=${fmt(tm, 1)}\\ \\text{MPa}\\quad n=\\dfrac{\\tau_{all}}{\\tau_{max}}=${fmt(nn, 2)}\\quad h_{req}\\approx${fmt(hreq, 1)}\\ \\text{mm}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="h"
            label={'h'}
            name="weld leg size"
            def="Length of the side of the fillet triangle. The throat that carries the load is 0.707 times this."
            min={3}
            max={12}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="weld length"
            def="Length of each of the two parallel welds."
            min={50}
            max={200}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label={'b'}
            name="weld spacing"
            def="Distance between the two parallel welds. Moving them apart makes the group much stiffer in torsion."
            min={40}
            max={150}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="F"
            label={'F'}
            name="load"
            def="Force on the bracket, parallel to the welds."
            min={1}
            max={30}
            step={1}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label={'e'}
            name="load eccentricity"
            def="Distance from the line of the load to the centroid of the weld group. It creates the twisting moment."
            min={50}
            max={250}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="ta"
            label={'\\tau_{all}'}
            name="allowable shear stress"
            def="Largest shear stress permitted in the weld throat. Divided by the actual stress it gives the safety factor."
            min={60}
            max={200}
            step={10}
            unit=" MPa"
          />
          <Note>
            {
              'A fillet weld fails in the 45° throat, of size t = 0.707 h. For a bracket with two parallel vertical welds loaded at an eccentricity e, treat the throats as a line with unit-width polar moment Ju = d(3b² + d²)/6. The primary shear F/A is the same everywhere; the secondary shear M r/J is perpendicular to the radius from the weld centroid and largest at the corners; add them as vectors and check the worst corner. Stress is inversely proportional to h, so the required leg size is found by simple scaling.'
            }
          </Note>
        </>
      }
    />
  )
}
