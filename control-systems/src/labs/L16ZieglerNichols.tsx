import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L16ZieglerNichols() {
  const [v, set] = useVals({ K: 1, T: 2, L: 0.5, rule: 'pid' })
  const { Kp, Ti, Td } =
    v.rule === 'p'
      ? { Kp: v.T / (v.K * v.L), Ti: Infinity, Td: 0 }
      : v.rule === 'pi'
        ? { Kp: (0.9 * v.T) / (v.K * v.L), Ti: v.L / 0.3, Td: 0 }
        : { Kp: (1.2 * v.T) / (v.K * v.L), Ti: 2 * v.L, Td: 0.5 * v.L }
  const r = useMemo(() => {
    const dt = 0.002,
      Tend = Math.max(15, 8 * (v.T + v.L)),
      n = Math.round(Tend / dt),
      nd = Math.round(v.L / dt)
    const ubuf: number[] = [],
      t: number[] = [],
      y: number[] = [],
      u: number[] = [],
      yo: number[] = []
    let x = 0,
      I = 0,
      xo = 0,
      yPrev = 0
    for (let k = 0; k < n; k++) {
      const e = 1 - x,
        D = -(x - yPrev) / dt
      yPrev = x
      I += e * dt
      const U = Kp * (e + (Number.isFinite(Ti) ? I / Ti : 0) + Td * D)
      ubuf.push(U)
      const ud = ubuf.length > nd ? ubuf[ubuf.length - 1 - nd] : 0
      x += ((v.K * ud - x) / v.T) * dt
      const udo = k * dt >= v.L ? 1 : 0
      xo += ((v.K * udo - xo) / v.T) * dt
      if (k % 5 === 0) {
        t.push(k * dt)
        y.push(x)
        u.push(U)
        yo.push(xo)
      }
    }
    return { t, y, u, yo, Tend }
  }, [v.K, v.T, v.L, v.rule]) // eslint-disable-line react-hooks/exhaustive-deps
  const peak = Math.max(...r.y),
    os = Math.max(0, (peak - 1) * 100)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) / 2
    const tang = r.t.filter((t) => t <= v.L + v.T),
      ys = tang.map((t) => (t < v.L ? 0 : (v.K / v.T) * (t - v.L)))
    plotBox(
      g,
      { x: 62, y: 20, w: W - 80, h: hh },
      [
        {
          x: r.t.filter((t) => t < v.L + 4 * v.T),
          y: r.yo.slice(0, r.t.filter((t) => t < v.L + 4 * v.T).length),
          color: C.blue,
          label: 'open-loop step (S-curve)',
        },
        {
          x: tang,
          y: ys.map((y) => Math.min(y, v.K * 1.05)),
          color: C.orange,
          dash: [5, 4],
          label: `tangent: L=${v.L}, T=${v.T} (from S-curve)`,
        },
      ],
      { xlabel: 't [s]' },
    )
    plotBox(
      g,
      { x: 62, y: 20 + hh + 40, w: W - 80, h: hh },
      [
        { x: r.t, y: r.y, color: C.green, label: 'closed loop with Z–N gains' },
        { x: [0, r.Tend], y: [1, 1], color: C.grid, dash: [4, 4], label: 'setpoint' },
      ],
      { xlabel: 't [s]', yr: [0, Math.max(1.6, peak * 1.05)] },
    )
  }
  return (
    <Lab2D
      title="Ziegler–Nichols tuning from the open-loop step response"
      sub="plant K e^{−Ls}/(Ts+1) → K_p, T_i, T_d"
      draw={draw}
      readout={`K_p=${fmt(Kp, 2)}\\quad T_i=${Number.isFinite(Ti) ? fmt(Ti, 2) : '\\infty'}\\ \\text{s}\\quad T_d=${fmt(Td, 2)}\\ \\text{s}\\quad \\text{overshoot}=${fmt(os, 0)}\\%`}
      controls={
        <>
          <Choice
            label="Controller type"
            value={v.rule}
            options={[
              ['p', 'P'],
              ['pi', 'PI'],
              ['pid', 'PID'],
            ]}
            onChange={(x) => set('rule', x)}
          />
          <Slider
            label="K"
            name="plant gain"
            def="DC gain of the plant."
            value={v.K}
            min={0.5}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('K', x)}
          />
          <Slider
            label="T"
            name="time constant"
            def="Lag time constant of the plant (the S-curve's rise time)."
            value={v.T}
            min={0.5}
            max={5}
            step={0.1}
            unit=" s"
            onChange={(x) => set('T', x)}
          />
          <Slider
            label="L"
            name="delay"
            def="Transport delay (dead time) of the plant."
            value={v.L}
            min={0.1}
            max={2}
            step={0.05}
            unit=" s"
            onChange={(x) => set('L', x)}
          />
          <Note>
            Method 1 reads the delay L and time constant T from the tangent at the S-curve's steepest point,
            then sets: P: K_p = T/(KL); PI: 0.9T/(KL), T_i = L/0.3; PID: 1.2T/(KL), T_i = 2L, T_d = 0.5L. The
            rules aim at a quarter-decay ratio, which typically gives 10–60 % overshoot — a starting point to
            detune, not a final design. The bigger L/T, the harder the loop.
          </Note>
        </>
      }
    />
  )
}
