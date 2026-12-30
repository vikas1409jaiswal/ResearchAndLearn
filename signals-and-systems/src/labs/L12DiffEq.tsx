import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

type In = 'imp' | 'step' | 'sin'
export default function L12DiffEq() {
  const [inp, setInp] = useState<In>('step')
  const [v, set] = useVals({ a: 0.8, b: 0, w: 0.5 })
  const N = 50,
    ns = Array.from({ length: N }, (_, i) => i)
  const x = ns.map((n) => (inp === 'imp' ? (n === 0 ? 1 : 0) : inp === 'step' ? 1 : Math.sin(v.w * n)))
  const y: number[] = []
  ns.forEach((n) => y.push(v.a * (n ? y[n - 1] : 0) + x[n] + v.b * (n ? x[n - 1] : 0)))
  const hh: number[] = []
  ns.forEach((n) => hh.push(v.a * (n ? hh[n - 1] : 0) + (n === 0 ? 1 : 0) + v.b * (n === 1 ? 1 : 0)))
  const ws = lin(0, Math.PI, 200),
    mg = ws.map((w) => {
      const nr = [1 + v.b * Math.cos(w), -v.b * Math.sin(w)],
        dr = [1 - v.a * Math.cos(w), v.a * Math.sin(w)]
      return Math.hypot(nr[0], nr[1]) / Math.hypot(dr[0], dr[1])
    })
  const stable = Math.abs(v.a) < 1
  const dc = (1 + v.b) / (1 - v.a)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h2 = (H - 110) / 2,
      w2 = W * 0.55 - 70
    const stem = (
      b: { x: number; y: number; w: number; h: number },
      d: number[],
      col: string,
      lab: string,
      yr?: [number, number],
    ) => {
      const { X, Y } = plotBox(g, b, [{ x: ns, y: d, color: col, label: lab }], { xr: [0, N - 1], yr })
      g.strokeStyle = col
      g.lineWidth = 1.5
      d.forEach((q, n) => {
        g.beginPath()
        g.moveTo(X(n), Y(0))
        g.lineTo(X(n), Y(q))
        g.stroke()
        g.fillStyle = col
        g.beginPath()
        g.arc(X(n), Y(q), 2.5, 0, 7)
        g.fill()
      })
    }
    const ymax = Math.min(20, Math.max(2, ...y.map(Math.abs)) * 1.1)
    stem({ x: 60, y: 24, w: w2, h: h2 }, x, C.blue, 'x[n]', [-1.5, 1.5])
    stem(
      { x: 60, y: 24 + h2 + 50, w: w2, h: h2 },
      y.map((q) => Math.max(-ymax, Math.min(ymax, q))),
      C.orange,
      'y[n]',
      [-ymax, ymax],
    )
    const bx = 60 + w2 + 60,
      bw = W - bx - 30
    stem(
      { x: bx, y: 24, w: bw, h: h2 },
      hh.map((q) => Math.max(-6, Math.min(6, q))),
      C.green,
      'h[n] = impulse response',
      [-1, 3],
    )
    plotBox(
      g,
      { x: bx, y: 24 + h2 + 50, w: bw, h: h2 },
      [{ x: ws, y: mg.map((q) => Math.min(q, 20)), color: C.purple, label: '|H(e^{jω})|' }],
      { xlabel: 'ω [rad]', xr: [0, Math.PI] },
    )
  }
  return (
    <Lab2D
      title="Difference equations: y[n] = a·y[n−1] + x[n] + b·x[n−1]"
      sub="recursive (IIR) discrete-time system: impulse, step and sinusoidal response"
      draw={draw}
      readout={`h[n]=a^nu[n]+b\\,a^{n-1}u[n-1]\\quad \\text{${stable ? 'stable (|a|<1)' : 'UNSTABLE'}}\\quad H(1)=\\dfrac{1+b}{1-a}=${stable ? fmt(dc, 2) : '\\infty'}\\quad \\text{time constant }\\approx${stable && Math.abs(v.a) > 0 ? fmt(-1 / Math.log(Math.abs(v.a)), 1) : '\\text{—}'}\\ \\text{samples}`}
      controls={
        <>
          <Choice
            label="Input signal"
            value={inp}
            onChange={setInp}
            options={[
              ['imp', 'Impulse'],
              ['step', 'Unit step'],
              ['sin', 'Sinusoid'],
            ]}
          />
          <Slider
            label="a"
            name="feedback coefficient"
            def="Coefficient of y[n−1]; |a| < 1 is stable."
            value={v.a}
            min={-1.1}
            max={1.1}
            step={0.02}
            unit=""
            onChange={(q) => set('a', q)}
          />
          <Slider
            label="b"
            name="feed-forward coefficient"
            def="Coefficient of x[n−1]."
            value={v.b}
            min={-1}
            max={1}
            step={0.05}
            unit=""
            onChange={(q) => set('b', q)}
          />
          <Slider
            label="\omega"
            name="sinusoid frequency"
            def="Frequency of the sinusoidal input in radians per sample."
            value={v.w}
            min={0.05}
            max={3}
            step={0.05}
            unit=""
            onChange={(q) => set('w', q)}
          />
          <Note>
            A linear constant-coefficient difference equation with feedback (a ≠ 0) has an infinite impulse
            response a^n: the pole at z = a is its whole story. Stability needs |a| below 1; at a = 1 the
            system is a pure accumulator (step input gives a ramp), above 1 it blows up. The step response
            approaches the DC gain H(1) = (1+b)/(1−a) with time constant −1/ln|a| samples; the output to a
            sinusoid is the same sinusoid scaled by |H| at that frequency and shifted. For negative a the
            response alternates in sign.
          </Note>
        </>
      }
    />
  )
}
