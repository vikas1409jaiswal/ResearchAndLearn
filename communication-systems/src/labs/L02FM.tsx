import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

/** Bessel function J_n(x) by power series (fine for x ≤ ~12) */
function J(n: number, x: number) {
  let s = 0,
    term = Math.pow(x / 2, n) / fact(n)
  for (let k = 0; k < 40; k++) {
    s += term
    term *= -((x / 2) * (x / 2)) / ((k + 1) * (k + 1 + n))
  }
  return s
}
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
export default function L02FM() {
  const [beta, setBeta] = useState(2),
    [fm, setFm] = useState(2)
  const fc = 20
  const N = 1500,
    ts: number[] = [],
    y: number[] = []
  for (let i = 0; i < N; i++) {
    const t = i / N
    ts.push(t)
    y.push(Math.cos(2 * Math.PI * fc * t + beta * Math.sin(2 * Math.PI * fm * t)))
  }
  const nmax = Math.ceil(beta) + 4,
    amps: [number, number][] = []
  for (let n = -nmax; n <= nmax; n++) amps.push([fc + n * fm, Math.abs(J(Math.abs(n), beta))])
  const sig = amps.filter(([, a]) => a >= 0.01),
    bw = sig.length ? Math.max(...sig.map(([f]) => f)) - Math.min(...sig.map(([f]) => f)) : 0
  const carson = 2 * (beta + 1) * fm,
    j0 = Math.abs(J(0, beta))
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const ph = (h - 140) / 2
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: ph },
      [
        { x: ts, y, color: C.orange, label: 'FM wave' },
        { x: ts, y: ts.map((t) => Math.sin(2 * Math.PI * fm * t) * 0.9), color: C.green, label: 'message' },
      ],
      { xr: [0, 1], yr: [-1.2, 1.2], xlabel: 't' },
    )
    const span = Math.max(12, nmax * fm + 4)
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24 + ph + 50, w: w - 110, h: ph },
      [{ x: [0, 1], y: [0, 0], color: C.axis, label: 'spectrum |J_n(β)|' }],
      { xr: [fc - span, fc + span], yr: [0, 1.05], xlabel: 'frequency (Hz, relative)' },
    )
    amps.forEach(([f, a], i) => {
      g.fillStyle = f === fc ? C.orange : Math.abs(a) >= 0.01 ? C.cyan : C.axis
      g.fillRect(X(f) - 3, Y(a), 6, Y(0) - Y(a))
      void i
    })
  }
  return (
    <Lab2D
      title="Frequency modulation (FM) — Bessel spectrum"
      sub="s(t) = Ac cos(2π fc t + β sin 2π fm t): the sideband amplitudes are Bessel functions"
      draw={draw}
      readout={`\\beta=\\frac{\\Delta f}{f_m}=${beta.toFixed(1)}\\quad s(t)=\\sum_nJ_n(\\beta)\\cos[2\\pi(f_c+nf_m)t]\\quad BW_{Carson}=2(\\beta+1)f_m=${carson.toFixed(0)}\\text{ Hz}\\quad BW_{>1\\%}=${bw.toFixed(0)}\\text{ Hz}\\quad \\text{carrier}=|J_0|=${j0.toFixed(2)}`}
      controls={
        <>
          <Slider
            label="β"
            value={beta}
            min={0.2}
            max={8}
            step={0.1}
            unit=""
            name="modulation index"
            def="Peak frequency deviation divided by the message frequency."
            onChange={setBeta}
          />
          <Slider
            label="f_m"
            value={fm}
            min={1}
            max={4}
            step={1}
            unit=" Hz"
            name="message frequency"
            def="Message tone frequency; sideband spacing."
            onChange={setFm}
          />
          <Note>
            FM has constant amplitude; the information is in the zero crossings. Bandwidth grows with β:
            narrow-band FM (β &lt; 0.3) looks like AM with bandwidth 2f_m, wide-band needs about 2(β+1)f_m
            (Carson). The carrier amplitude |J₀(β)| goes to zero at β = 2.405, 5.52, … — a classic way to
            calibrate deviation.
          </Note>
        </>
      }
    />
  )
}
