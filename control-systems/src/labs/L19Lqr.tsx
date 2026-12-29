import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { rk4 } from '@shared/numeric'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L19Lqr() {
  const [v, set] = useVals({ a: 1, q1: 10, q2: 1, r: 1 })
  const res = useMemo(() => {
    // steady-state Riccati by integrating dP/dt = AᵀP + PA − P B R⁻¹ Bᵀ P + Q from P = 0
    let p1 = 0,
      p2 = 0,
      p3 = 0
    const dt = 0.002
    for (let k = 0; k < 15000; k++) {
      const d1 = 2 * v.a * p2 - (p2 * p2) / v.r + v.q1,
        d2 = p1 + v.a * p3 - (p2 * p3) / v.r,
        d3 = 2 * p2 - (p3 * p3) / v.r + v.q2 // A = [[0,1],[a,0]], B=[0,1]ᵀ
      p1 += dt * d1
      p2 += dt * d2
      p3 += dt * d3
    }
    const k1 = p2 / v.r,
      k2 = p3 / v.r
    const f = (_t: number, x: number[]) => [x[1], v.a * x[0] - k1 * x[0] - k2 * x[1]]
    let x = [1, 0]
    const t: number[] = [],
      x1: number[] = [],
      x2: number[] = [],
      u: number[] = []
    for (let k = 0; k < 1500; k++) {
      if (k % 3 === 0) {
        t.push(k * 0.004)
        x1.push(x[0])
        x2.push(x[1])
        u.push(-k1 * x[0] - k2 * x[1])
      }
      x = rk4(f, 0, x, 0.004)
    }
    const tr = -k2,
      det = k1 - v.a
    return { k1, k2, t, x1, x2, u, J: p1, tr, det }
  }, [v])
  const disc = (res.tr * res.tr) / 4 - res.det
  const poles =
    disc >= 0
      ? `${fmt(res.tr / 2 + Math.sqrt(disc), 2)},\\ ${fmt(res.tr / 2 - Math.sqrt(disc), 2)}`
      : `${fmt(res.tr / 2, 2)}\\pm j${fmt(Math.sqrt(-disc), 2)}`
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 100) / 2
    plotBox(
      g,
      { x: 62, y: 20, w: W - 80, h: hh },
      [
        { x: res.t, y: res.x1, color: C.blue, label: 'x₁ (position)' },
        { x: res.t, y: res.x2, color: C.green, label: 'x₂ (velocity)' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: 62, y: 20 + hh + 40, w: W - 80, h: hh },
      [{ x: res.t, y: res.u, color: C.orange, label: 'control effort u = −Kx' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Linear quadratic regulator (LQR)"
      sub="minimise J = ∫ (xᵀQx + R u²) dt"
      draw={draw}
      readout={`K=R^{-1}B^TP=[${fmt(res.k1, 2)},\\ ${fmt(res.k2, 2)}]\\quad \\text{poles: }${poles}\\quad J_{min}=x_0^TPx_0=${fmt(res.J, 2)}`}
      controls={
        <>
          <Slider
            label="a"
            name="plant instability"
            def="Plant x₂′ = a x₁ + u. a = 0 is a double integrator, a > 0 an unstable inverted pendulum."
            value={v.a}
            min={0}
            max={4}
            step={0.1}
            unit=""
            onChange={(x) => set('a', x)}
          />
          <Slider
            label="Q_1"
            name="penalty on position"
            def="Weight on x₁² in the cost; larger means the controller works harder to keep x₁ small."
            value={v.q1}
            min={0.1}
            max={200}
            step={0.1}
            unit=""
            onChange={(x) => set('q1', x)}
          />
          <Slider
            label="Q_2"
            name="penalty on velocity"
            def="Weight on x₂² in the cost."
            value={v.q2}
            min={0}
            max={50}
            step={0.1}
            unit=""
            onChange={(x) => set('q2', x)}
          />
          <Slider
            label="R"
            name="penalty on control"
            def="Weight on u²; larger means cheaper control, so a gentler, slower response."
            value={v.r}
            min={0.01}
            max={20}
            step={0.01}
            unit=""
            onChange={(x) => set('r', x)}
          />
          <Note>
            LQR picks the feedback gain K that minimises the cost, by solving the algebraic Riccati equation
            AᵀP + PA − PBR⁻¹BᵀP + Q = 0 (here by integrating the Riccati differential equation to steady
            state). The result is always stable (for stabilisable/detectable plants), with ≥ 60° phase margin.
            Weights are the design knob: raise Q for speed, raise R for economy of effort.
          </Note>
        </>
      }
    />
  )
}
