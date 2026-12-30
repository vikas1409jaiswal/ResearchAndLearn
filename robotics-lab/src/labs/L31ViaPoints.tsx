import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, plotBox } from '@shared/draw'

/** Cubic Hermite segments through knots th[0..3] with equal duration T and knot velocities v[0..3]. */
function build(th: number[], T: number, mode: string) {
  const v = [0, 0, 0, 0]
  if (mode === 'avg') {
    // Craig 7.x heuristic: average of neighbouring slopes, zero if the slope changes sign
    for (let i = 1; i < 3; i++) {
      const a = (th[i] - th[i - 1]) / T,
        b = (th[i + 1] - th[i]) / T
      v[i] = a * b <= 0 ? 0 : (a + b) / 2
    }
  } else if (mode === 'spline') {
    // C2 spline: 4v1+v2 = 3(th2-th0)/T ; v1+4v2 = 3(th3-th1)/T
    const r1 = (3 * (th[2] - th[0])) / T,
      r2 = (3 * (th[3] - th[1])) / T
    v[1] = (4 * r1 - r2) / 15
    v[2] = (4 * r2 - r1) / 15
  }
  const t: number[] = [],
    p: number[] = [],
    vel: number[] = [],
    acc: number[] = []
  const N = 90
  for (let seg = 0; seg < 3; seg++)
    for (let k = 0; k <= N; k++) {
      const s = k / N,
        a = th[seg],
        b = th[seg + 1],
        va = v[seg],
        vb = v[seg + 1]
      const h00 = 2 * s ** 3 - 3 * s * s + 1,
        h10 = s ** 3 - 2 * s * s + s,
        h01 = -2 * s ** 3 + 3 * s * s,
        h11 = s ** 3 - s * s
      t.push(seg * T + s * T)
      p.push(h00 * a + h10 * T * va + h01 * b + h11 * T * vb)
      vel.push(((6 * s * s - 6 * s) * (a - b)) / T + (3 * s * s - 4 * s + 1) * va + (3 * s * s - 2 * s) * vb)
      acc.push(((12 * s - 6) * (a - b)) / (T * T) + ((6 * s - 4) * va + (6 * s - 2) * vb) / T)
    }
  return { t, p, vel, acc, v }
}

export default function L31ViaPoints() {
  const [v, set] = useVals({ a: 40, b: 10, c: 60, T: 1, mode: 'avg' })
  const r = useMemo(() => build([0, v.a, v.b, v.c], v.T, v.mode), [v])
  const peakV = Math.max(...r.vel.map(Math.abs)),
    peakA = Math.max(...r.acc.map(Math.abs))
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const m = 54,
      hh = (h - 4 * 28) / 3
    const knotsT = [0, v.T, 2 * v.T, 3 * v.T],
      knotsP = [0, v.a, v.b, v.c]
    plotBox(
      g,
      { x: m, y: 18, w: w - m - 16, h: hh },
      [
        { x: r.t, y: r.p, color: C.blue, label: 'θ [deg]' },
        { x: knotsT, y: knotsP, color: C.orange, dash: [2, 6], label: 'via points' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: m, y: 18 + hh + 28, w: w - m - 16, h: hh },
      [{ x: r.t, y: r.vel, color: C.green, label: 'θ̇ [deg/s]' }],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: m, y: 18 + 2 * (hh + 28), w: w - m - 16, h: hh },
      [{ x: r.t, y: r.acc, color: C.red, label: 'θ̈ [deg/s²]' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Via points: cubic segments through intermediate positions"
      sub="θ(t) piecewise cubic, 3 equal segments"
      draw={draw}
      readout={`\\dot\\theta_{1,2}=\\big(${num(r.v[1], 1)},\\ ${num(r.v[2], 1)}\\big)\\ ^\\circ/s\\qquad |\\dot\\theta|_{max}=${num(peakV, 1)}\\ ^\\circ/s\\qquad |\\ddot\\theta|_{max}=${num(peakA, 0)}\\ ^\\circ/s^2`}
      controls={
        <>
          <Slider
            label="\theta_{via1}"
            name="first via point"
            def="Joint angle the path must pass at t = T."
            value={v.a}
            min={-90}
            max={120}
            unit="°"
            onChange={(x) => set('a', x)}
          />
          <Slider
            label="\theta_{via2}"
            name="second via point"
            def="Joint angle the path must pass at t = 2T."
            value={v.b}
            min={-90}
            max={120}
            unit="°"
            onChange={(x) => set('b', x)}
          />
          <Slider
            label="\theta_f"
            name="goal"
            def="Final joint angle, reached at t = 3T."
            value={v.c}
            min={-90}
            max={120}
            unit="°"
            onChange={(x) => set('c', x)}
          />
          <Slider
            label="T"
            name="segment time"
            def="Duration of each of the three segments, in seconds."
            value={v.T}
            min={0.3}
            max={3}
            step={0.1}
            unit=" s"
            onChange={(x) => set('T', x)}
          />
          <Choice
            label="Via point method"
            value={v.mode}
            options={[
              ['stop', 'stop at each via'],
              ['avg', 'heuristic velocities'],
              ['spline', 'C² spline'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Note>
            "Stop" gives zero velocity at every via point: simple but jerky. The heuristic averages the
            neighbouring slopes (zero if the slope changes sign). The spline picks velocities so acceleration
            is also continuous.
          </Note>
        </>
      }
    />
  )
}
