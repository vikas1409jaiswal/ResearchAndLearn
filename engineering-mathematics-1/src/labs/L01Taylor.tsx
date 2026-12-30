import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { FUNCTIONS, remainderBound, taylor, type Fn } from '../lib/series'

const NAMES: Record<Fn, string> = { exp: 'e^x', sin: '\\sin x', log: '\\ln(1+x)' }

export default function L01Taylor() {
  const [v, set] = useVals({ fn: 'exp' as Fn, n: 2, x: 1.5 })
  const range: [number, number] = v.fn === 'log' ? [-0.9, 2] : [-4, 4]
  const x = Math.min(range[1], Math.max(range[0], v.x))
  const f = FUNCTIONS[v.fn]
  const exact = f(x),
    approx = taylor(v.fn, x, v.n)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const xs = lin(range[0], range[1], 240)
    const yr: [number, number] = v.fn === 'exp' ? [-5, 25] : v.fn === 'sin' ? [-2.5, 2.5] : [-3, 2]
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map(f), color: C.blue, label: 'f(x)' },
          { x: xs, y: xs.map((s) => taylor(v.fn, s, v.n)), color: C.orange, label: `T${v.n}(x)` },
        ],
        opts: { xlabel: 'x', ylabel: 'value', xr: range, yr },
        mark: approx >= yr[0] && approx <= yr[1] ? [x, approx] : undefined,
      },
    ])
  }
  return (
    <Lab2D
      title="Taylor polynomials about 0"
      sub="each extra term matches one more derivative"
      draw={draw}
      readout={`f=${NAMES[v.fn]},\\quad f(x)=${fmt(exact, 5)}\\quad T_{${v.n}}(x)=${fmt(approx, 5)}\\quad |R_{${v.n}}|=${fmt(Math.abs(exact - approx), 5)}\\le${fmt(remainderBound(v.fn, x, v.n), 5)}`}
      controls={
        <>
          <Choice
            label="Function"
            value={v.fn}
            options={[
              ['exp', 'exponential eˣ'],
              ['sin', 'sine'],
              ['log', 'logarithm ln(1+x)'],
            ]}
            onChange={(fn) => set('fn', fn)}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="n"
            name="degree of the polynomial"
            def="The highest power kept. Each extra degree matches one more derivative of the function at 0."
            min={0}
            max={12}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label="x"
            name="point of comparison"
            def="Where the polynomial is compared with the function. The expansion is about 0, so the error grows with the distance from 0."
            min={-4}
            max={4}
            step={0.1}
          />
          <Note>
            {v.fn === 'log'
              ? 'The series of ln(1+x) converges only for −1 < x ≤ 1. Beyond 1, more terms make the error larger. Here x is held between −0.9 and 2.'
              : 'This series converges for every x, but far from 0 it needs many terms.'}
          </Note>
        </>
      }
    />
  )
}
