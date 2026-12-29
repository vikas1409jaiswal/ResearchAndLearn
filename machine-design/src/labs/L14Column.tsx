import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L14Column() {
  const [v, set] = useVals({ Sy: 350, E: 207, C: 1, sl: 100 })
  const E = v.E * 1e3,
    eul = (s: number) => (v.C * Math.PI * Math.PI * E) / (s * s),
    joh = (s: number) => v.Sy - ((v.Sy * v.Sy) / (4 * Math.PI * Math.PI * v.C * E)) * s * s
  const s1 = Math.sqrt((2 * Math.PI * Math.PI * v.C * E) / v.Sy),
    cr = (s: number) => (s < s1 ? joh(s) : eul(s)),
    ss = lin(10, 250, 120)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ss, y: ss.map((s) => Math.min(eul(s), 1.5 * v.Sy)), color: C.blue, label: 'Euler' },
          {
            x: ss.filter((s) => s <= s1),
            y: ss.filter((s) => s <= s1).map(joh),
            color: C.orange,
            label: 'Johnson',
          },
          { x: [10, 250], y: [v.Sy, v.Sy], color: C.red, label: 'Sy' },
        ],
        opts: {
          xlabel: 'slenderness ratio l/k',
          ylabel: 'critical stress [MPa]',
          xr: [10, 250],
          yr: [0, 1.5 * v.Sy],
        },
        mark: [v.sl, cr(v.sl)],
      },
    ])
  }
  return (
    <Lab2D
      title="Column buckling: Euler and Johnson"
      sub="critical stress against slenderness ratio with end-condition constant C"
      draw={draw}
      readout={`\\sigma_{cr}^{Euler}=\\dfrac{C\\pi^2E}{(l/k)^2}\\quad (l/k)_1=\\sqrt{\\dfrac{2\\pi^2CE}{S_y}}=${fmt(s1, 1)}\\quad \\sigma_{cr}=${fmt(cr(v.sl), 1)}\\ \\text{MPa}\\ (${v.sl < s1 ? '\\\\text{Johnson}' : '\\\\text{Euler}'})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Sy"
            label={'S_y'}
            name="yield strength"
            def="Stress at which the material yields in compression. It limits short columns but not slender ones."
            min={200}
            max={800}
            step={10}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="E"
            label={'E'}
            name="modulus"
            def="Young's modulus, the stiffness of the material. Slender columns buckle at a stress proportional to it."
            min={70}
            max={210}
            step={5}
            unit=" GPa"
          />
          <Sl
            v={v}
            set={set}
            k="C"
            label={'C'}
            name="end-condition constant"
            def="Effect of the end supports: 1 for both ends pinned, 4 for both fixed, 0.25 for one fixed and one free."
            min={0.25}
            max={4}
            step={0.25}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="sl"
            label={'l/k'}
            name="slenderness ratio"
            def="Column length divided by the radius of gyration of its cross-section. A slender column has a large value."
            min={10}
            max={250}
            step={5}
            unit=""
          />
          <Note>
            {
              'A slender column buckles elastically at Euler’s stress, which depends only on the modulus and the slenderness ratio l/k (k = radius of gyration), not on the strength. Short, stocky columns fail by yielding; the Johnson parabola joins smoothly to the Euler curve at the transition (l/k)1 = sqrt(2 pi² C E/Sy), where the stress is Sy/2. C = 1 for pin-ended, 4 for fixed-fixed, 2 for fixed-pinned, 1/4 for fixed-free. Use Johnson for l/k below the transition, Euler above it.'
            }
          </Note>
        </>
      }
    />
  )
}
