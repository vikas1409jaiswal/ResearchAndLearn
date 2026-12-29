import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Asymmetric test signal: ramp up on [−1,1], flat top to 2, then drops to 0 (so shift/flip/scale are obvious). */
const x = (t: number) => (t < -1 || t > 2 ? 0 : t < 1 ? (t + 1) / 2 : 1)
export default function L06Transform() {
  const [v, set] = useVals({ a: 1, t0: 0 })
  const a = v.a === 0 ? 0.1 : v.a
  const ts = lin(-6, 6, 600),
    y = (t: number) => x(a * t - v.t0)
  const xe = ts.map((t) => (x(t) + x(-t)) / 2),
    xo = ts.map((t) => (x(t) - x(-t)) / 2)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const h2 = (H - 110) / 2,
      w2 = W * 0.5 - 70
    plotBox(g, { x: 60, y: 24, w: w2, h: h2 }, [{ x: ts, y: ts.map(x), color: C.blue, label: 'x(t)' }], {
      xr: [-6, 6],
      yr: [-1.2, 1.4],
    })
    plotBox(
      g,
      { x: 60, y: 24 + h2 + 50, w: w2, h: h2 },
      [{ x: ts, y: ts.map(y), color: C.orange, label: `y(t) = x(${a.toFixed(1)}t − ${v.t0.toFixed(1)})` }],
      { xlabel: 't', xr: [-6, 6], yr: [-1.2, 1.4] },
    )
    const bx = 60 + w2 + 60
    plotBox(
      g,
      { x: bx, y: 24, w: W - bx - 30, h: h2 },
      [{ x: ts, y: xe, color: C.green, label: 'even part' }],
      { xr: [-6, 6], yr: [-1.2, 1.4] },
    )
    plotBox(
      g,
      { x: bx, y: 24 + h2 + 50, w: W - bx - 30, h: h2 },
      [{ x: ts, y: xo, color: C.red, label: 'odd part' }],
      { xlabel: 't', xr: [-6, 6], yr: [-1.2, 1.4] },
    )
  }
  const start = (-1 + v.t0) / a,
    end = (2 + v.t0) / a
  return (
    <Lab2D
      title="Transformations of the independent variable"
      sub="shifting, scaling, reversal — and the even/odd decomposition of any signal"
      draw={draw}
      readout={`y(t)=x(at-t_0)\\quad a=${fmt(a, 1)}\\ (${Math.abs(a) > 1 ? '\\text{compressed}' : Math.abs(a) < 1 ? '\\text{stretched}' : '\\text{unscaled}'}${a < 0 ? ',\\ \\text{reversed}' : ''})\\quad \\text{support: }[${fmt(Math.min(start, end), 2)},\\ ${fmt(Math.max(start, end), 2)}]\\quad x_e=\\tfrac{x(t)+x(-t)}2,\\ x_o=\\tfrac{x(t)-x(-t)}2`}
      controls={
        <>
          <Slider
            label="a"
            name="scale / reversal"
            def="Time-scale factor. |a| > 1 compresses, |a| < 1 stretches, negative flips the signal."
            value={v.a}
            min={-3}
            max={3}
            step={0.1}
            unit=""
            onChange={(q) => set('a', q)}
          />
          <Slider
            label="t_0"
            name="shift"
            def="y(t) = x(at − t₀): with a = 1, positive t₀ delays the signal by t₀."
            value={v.t0}
            min={-4}
            max={4}
            step={0.1}
            unit=""
            onChange={(q) => set('t0', q)}
          />
          <Note>
            Do the scaling and shifting in the right order: x(at − t₀) = x(a(t − t₀/a)), so the signal is
            scaled by a and then delayed by t₀/a. Any signal splits uniquely into an even part
            (mirror-symmetric) and an odd part (anti-symmetric); a real signal that is even has a purely real
            transform. Notice that the odd part vanishes at t = 0.
          </Note>
        </>
      }
    />
  )
}
