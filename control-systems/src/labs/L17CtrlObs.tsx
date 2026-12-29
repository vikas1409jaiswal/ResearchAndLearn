import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { rk4 } from '@shared/numeric'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

/** G(s) = (s + z)/((s+1)(s+2)) in controllable canonical form: A=[[0,1],[-2,-3]], B=[0,1], C=[z,1]. */
export default function L17CtrlObs() {
  const [v, set] = useVals({ z: 3, x1: 1, x2: 0 })
  const detC = -1,
    detO = (v.z - 1) * (v.z - 2)
  const out = (x: number[]) => v.z * x[0] + x[1]
  const r = useMemo(() => {
    const dt = 0.01,
      N = 500,
      t: number[] = [],
      ys: number[] = [],
      yf: number[] = []
    let a = [0, 0],
      b = [v.x1, v.x2]
    const f = (u: number) => (_t: number, x: number[]) => [x[1], -2 * x[0] - 3 * x[1] + u]
    for (let k = 0; k < N; k++) {
      t.push(k * dt)
      ys.push(out(a))
      yf.push(out(b))
      a = rk4(f(1), 0, a, dt)
      b = rk4(f(0), 0, b, dt)
    }
    return { t, ys, yf }
  }, [v.z, v.x1, v.x2]) // eslint-disable-line react-hooks/exhaustive-deps
  const cancel = Math.abs(detO) < 0.02,
    rankO = cancel ? 1 : 2
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) / 2
    plotBox(
      g,
      { x: 62, y: 20, w: W - 80, h: hh },
      [{ x: r.t, y: r.ys, color: C.blue, label: 'step response of the state model' }],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: 62, y: 20 + hh + 40, w: W - 80, h: hh },
      [{ x: r.t, y: r.yf, color: C.orange, label: 'free response y(t) from x(0) (u = 0)' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Controllability, observability and pole–zero cancellation"
      sub="rank [B AB] and rank [C; CA]"
      draw={draw}
      readout={`\\mathcal{C}=[B\\ AB]=\\begin{bmatrix}0&1\\\\1&-3\\end{bmatrix},\\ \\det=${detC}\\ (\\text{controllable})\\qquad \\mathcal{O}=\\begin{bmatrix}C\\\\CA\\end{bmatrix}=\\begin{bmatrix}${fmt(v.z, 1)}&1\\\\-2&${fmt(v.z - 3, 1)}\\end{bmatrix},\\ \\det=(z-1)(z-2)=${fmt(detO, 2)}\\ (\\text{rank }${rankO})`}
      controls={
        <>
          <Slider
            label="z"
            name="zero location"
            def="G(s) = (s + z)/((s+1)(s+2)). When −z coincides with a pole (z = 1 or 2) the zero cancels the pole."
            value={v.z}
            min={0}
            max={5}
            step={0.05}
            unit=""
            onChange={(x) => set('z', x)}
          />
          <Slider
            label="x_1(0)"
            name="initial state 1"
            def="Initial value of state 1 for the free response."
            value={v.x1}
            min={-2}
            max={2}
            step={0.1}
            unit=""
            onChange={(x) => set('x1', x)}
          />
          <Slider
            label="x_2(0)"
            name="initial state 2"
            def="Initial value of state 2 for the free response."
            value={v.x2}
            min={-2}
            max={2}
            step={0.1}
            unit=""
            onChange={(x) => set('x2', x)}
          />
          <Note>
            A system is completely controllable if rank[B, AB, …] = n and observable if rank[C; CA; …] = n. In
            the controllable canonical form used here the system is always controllable; observability is lost
            exactly when the zero cancels a pole (z = 1 or 2): a mode then exists in the state but never
            reaches the output. Try z = 1: the free response contains only e^(−2t). The transfer function
            hides such modes — a reason to prefer state-space analysis.
          </Note>
        </>
      }
    />
  )
}
