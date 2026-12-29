import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { rk4 } from '@shared/numeric'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L18Observer() {
  const [v, set] = useVals({ a21: 1, wc: 3, wo: 12, noise: 0.02, e0: 1 })
  const a22 = 0,
    zc = 0.8,
    zo = 0.8
  const k2 = 2 * zc * v.wc + a22,
    k1 = v.wc * v.wc + v.a21 // u = −k1 x̂1 − k2 x̂2 ; plant x' = [x2, a21 x1 + a22 x2 + u]
  const l1 = 2 * zo * v.wo + a22,
    l2 = v.wo * v.wo + l1 * a22 + v.a21
  const r = useMemo(() => {
    const dt = 0.002,
      N = 2500,
      t: number[] = [],
      x1: number[] = [],
      xh: number[] = [],
      er: number[] = [],
      u: number[] = []
    let s = [1, 0, 1 - v.e0, 0] // [x1, x2, x̂1, x̂2]
    let seed = 12345
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296 - 0.5
    }
    for (let k = 0; k < N; k++) {
      const n = 2 * v.noise * rnd(),
        uu = -(k1 * s[2] + k2 * s[3])
      const f = (_t: number, x: number[]) => [
        x[1],
        v.a21 * x[0] + a22 * x[1] + uu,
        x[3] + l1 * (x[0] + n - x[2]),
        v.a21 * x[2] + a22 * x[3] + uu + l2 * (x[0] + n - x[2]),
      ]
      if (k % 4 === 0) {
        t.push(k * dt)
        x1.push(s[0])
        xh.push(s[2])
        er.push(Math.hypot(s[0] - s[2], s[1] - s[3]))
        u.push(uu)
      }
      s = rk4(f, 0, s, dt)
    }
    return { t, x1, xh, er, u }
  }, [v]) // eslint-disable-line react-hooks/exhaustive-deps
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) / 2
    plotBox(
      g,
      { x: 62, y: 20, w: W - 80, h: hh },
      [
        { x: r.t, y: r.x1, color: C.blue, label: 'true x₁' },
        { x: r.t, y: r.xh, color: C.orange, dash: [5, 4], label: 'estimate x̂₁' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: 62, y: 20 + hh + 40, w: W - 80, h: hh },
      [{ x: r.t, y: r.er, color: C.red, label: 'estimation error ‖x − x̂‖' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="State observer with state-feedback control (separation principle)"
      sub="x̂' = A x̂ + B u + L (y − C x̂) , u = −K x̂"
      draw={draw}
      readout={`K=[${fmt(k1, 2)},\\ ${fmt(k2, 2)}]\\quad L=[${fmt(l1, 1)},\\ ${fmt(l2, 1)}]^T\\quad \\text{controller poles: }\\omega_c=${v.wc}\\quad \\text{observer poles: }\\omega_o=${v.wo}\\ (\\times${fmt(v.wo / v.wc, 1)})`}
      controls={
        <>
          <Slider
            label="a_{21}"
            name="instability"
            def="Plant x₂′ = a₂₁ x₁ + u; a₂₁ > 0 makes it open-loop unstable (like an inverted pendulum)."
            value={v.a21}
            min={0}
            max={4}
            step={0.1}
            unit=""
            onChange={(x) => set('a21', x)}
          />
          <Slider
            label="\omega_c"
            name="controller bandwidth"
            def="Natural frequency of the closed-loop (state-feedback) poles, ζ = 0.8."
            value={v.wc}
            min={1}
            max={10}
            step={0.5}
            unit=" rad/s"
            onChange={(x) => set('wc', x)}
          />
          <Slider
            label="\omega_o"
            name="observer bandwidth"
            def="Natural frequency of the observer error dynamics, ζ = 0.8. A rule of thumb is 2–5 times ω_c."
            value={v.wo}
            min={2}
            max={60}
            step={1}
            unit=" rad/s"
            onChange={(x) => set('wo', x)}
          />
          <Slider
            label="\sigma"
            name="sensor noise"
            def="Amplitude of measurement noise on y = x₁."
            value={v.noise}
            min={0}
            max={0.2}
            step={0.01}
            unit=""
            onChange={(x) => set('noise', x)}
          />
          <Slider
            label="e_0"
            name="initial estimate error"
            def="Initial error of the estimate x̂₁(0) relative to the true x₁(0) = 1."
            value={v.e0}
            min={0}
            max={1}
            step={0.1}
            unit=""
            onChange={(x) => set('e0', x)}
          />
          <Note>
            The observer is a copy of the plant corrected by the output error; its error obeys ė = (A − LC)e,
            independent of u, so controller and observer poles can be designed separately. A faster observer
            recovers from the initial error sooner but amplifies sensor noise — a trade-off that the Kalman
            filter resolves optimally.
          </Note>
        </>
      }
    />
  )
}
