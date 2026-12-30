import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { interpolate, nodes, runge, type Nodes } from '../lib/interpolation'

export default function L10Runge() {
  const [v, set] = useVals({ kind: 'equal' as Nodes, n: 9 })
  const xs = nodes(v.kind, v.n)
  const ys = xs.map(runge)
  const grid = lin(-1, 1, 401)
  const p = grid.map((x) => interpolate(xs, ys, x))
  const worst = Math.max(...grid.map((x, i) => Math.abs(p[i] - runge(x))))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: grid, y: grid.map(runge), color: C.blue, label: 'f(x)' },
          { x: grid, y: p, color: C.orange, label: 'p(x)' },
          {
            x: xs.flatMap((x) => [x, x, x]),
            y: ys.flatMap((y) => [0, y, 0]),
            color: C.green,
            label: 'nodes',
          },
        ],
        opts: { xlabel: 'x', ylabel: 'value', xr: [-1, 1], yr: [-1, 2] },
      },
    ])
  }
  return (
    <Lab2D
      title="Runge's phenomenon"
      sub="more equally spaced points can make the fit worse"
      draw={draw}
      readout={`f(x)=\\dfrac{1}{1+25x^2}\\qquad \\text{degree}=${v.n - 1}\\qquad \\max|f-p|=${fmt(worst, 3)}`}
      controls={
        <>
          <Choice
            label="Nodes"
            value={v.kind}
            options={[
              ['equal', 'equally spaced'],
              ['chebyshev', 'Chebyshev'],
            ]}
            onChange={(kind) => set('kind', kind)}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="m"
            name="number of nodes"
            def="The polynomial through m points has degree m − 1 at most."
            min={3}
            max={21}
            step={1}
          />
          <Note>
            A green stem stands at each node, where p equals f. Chebyshev nodes crowd towards the ends, where
            the error would otherwise grow.
          </Note>
        </>
      }
    />
  )
}
