import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { rk4 } from '@shared/numeric'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L15Linearization() {
  const [v, set] = useVals({ th0: 60, zeta: 0.05, wn: 2 })
  const r = useMemo(() => {
    const dt = 0.005,
      N = 2400,
      th0 = (v.th0 * Math.PI) / 180
    const nl = (_t: number, x: number[]) => [x[1], -v.wn * v.wn * Math.sin(x[0]) - 2 * v.zeta * v.wn * x[1]]
    const li = (_t: number, x: number[]) => [x[1], -v.wn * v.wn * x[0] - 2 * v.zeta * v.wn * x[1]]
    let a = [th0, 0],
      b = [th0, 0]
    const t: number[] = [],
      yn: number[] = [],
      yl: number[] = [],
      err: number[] = []
    for (let k = 0; k < N; k++) {
      if (k % 2 === 0) {
        t.push(k * dt)
        yn.push((a[0] * 180) / Math.PI)
        yl.push((b[0] * 180) / Math.PI)
        err.push(((a[0] - b[0]) * 180) / Math.PI)
      }
      a = rk4(nl, 0, a, dt)
      b = rk4(li, 0, b, dt)
    }
    return { t, yn, yl, err }
  }, [v])
  const th0 = (v.th0 * Math.PI) / 180,
    T0 = (2 * Math.PI) / v.wn,
    Tnl = T0 * (1 + (th0 * th0) / 16 + (11 * th0 ** 4) / 3072)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) / 2
    plotBox(
      g,
      { x: 62, y: 20, w: W - 80, h: hh },
      [
        { x: r.t, y: r.yn, color: C.blue, label: 'nonlinear: θ″ = −ωₙ² sinθ …' },
        { x: r.t, y: r.yl, color: C.orange, dash: [5, 4], label: 'linearised: θ″ = −ωₙ² θ …' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: 62, y: 20 + hh + 40, w: W - 80, h: hh },
      [{ x: r.t, y: r.err, color: C.red, label: 'difference [deg]' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Linearisation of a nonlinear system: the pendulum"
      sub="sinθ ≈ θ near the operating point θ = 0"
      draw={draw}
      readout={`\\ddot\\theta+2\\zeta\\omega_n\\dot\\theta+\\omega_n^2\\sin\\theta=0\\ \\approx\\ \\ddot\\theta+2\\zeta\\omega_n\\dot\\theta+\\omega_n^2\\theta=0\\quad T_{lin}=${fmt(T0, 2)}\\ \\text{s}\\quad T_{nl}\\approx${fmt(Tnl, 2)}\\ \\text{s}\\quad \\text{error in sin}\\ \\theta\\approx${fmt((1 - Math.sin(th0) / th0) * 100, 1)}\\%`}
      controls={
        <>
          <Slider
            label="\theta_0"
            name="initial angle"
            def="Starting angle of the pendulum; the linear model is good only for small angles."
            value={v.th0}
            min={5}
            max={150}
            step={5}
            unit="°"
            onChange={(x) => set('th0', x)}
          />
          <Slider
            label="\zeta"
            name="damping ratio"
            def="Damping of the swing."
            value={v.zeta}
            min={0}
            max={0.5}
            step={0.01}
            unit=""
            onChange={(x) => set('zeta', x)}
          />
          <Slider
            label="\omega_n"
            name="natural frequency"
            def="√(g/l) of the linearised pendulum."
            value={v.wn}
            min={1}
            max={5}
            step={0.1}
            unit=" rad/s"
            onChange={(x) => set('wn', x)}
          />
          <Note>
            Linearisation expands f(x, u) in a Taylor series about an operating point and keeps the
            first-order terms: here sinθ ≈ θ. At θ₀ = 10° the two curves are indistinguishable; at 60° the
            real pendulum swings more slowly (period grows with amplitude) and the phase error accumulates. A
            linearised controller is only guaranteed near the operating point.
          </Note>
        </>
      }
    />
  )
}
