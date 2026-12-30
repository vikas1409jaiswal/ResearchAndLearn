import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

type Kind = 'rect' | 'tri' | 'gauss' | 'exp'
const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x))
const SIG: Record<
  Kind,
  {
    n: string
    x: (t: number, T: number) => number
    X: (f: number, T: number) => number
    bw: (T: number) => string
  }
> = {
  rect: {
    n: 'rectangular pulse',
    x: (t, T) => (Math.abs(t) <= T / 2 ? 1 : 0),
    X: (f, T) => T * sinc(f * T),
    bw: (T) => `1/T = ${fmt(1 / T, 2)}\\ \\text{Hz (null-to-null }2/T)`,
  },
  tri: {
    n: 'triangular pulse',
    x: (t, T) => Math.max(0, 1 - Math.abs(t) / T),
    X: (f, T) => T * sinc(f * T) ** 2,
    bw: (T) => `1/T = ${fmt(1 / T, 2)}\\ \\text{Hz}`,
  },
  gauss: {
    n: 'Gaussian',
    x: (t, T) => Math.exp(-Math.PI * (t / T) ** 2),
    X: (f, T) => T * Math.exp(-Math.PI * (f * T) ** 2),
    bw: (T) => `\\sim 1/T = ${fmt(1 / T, 2)}\\ \\text{Hz (self-dual)}`,
  },
  exp: {
    n: 'two-sided exponential',
    x: (t, T) => Math.exp(-Math.abs(t) / T),
    X: (f, T) => (2 * T) / (1 + (2 * Math.PI * f * T) ** 2),
    bw: (T) => `f_{3dB}=1/(2\\pi T)=${fmt(1 / (2 * Math.PI * T), 3)}\\ \\text{Hz}`,
  },
}
export default function L07FtPairs() {
  const [kind, setKind] = useState<Kind>('rect')
  const [v, set] = useVals({ T: 1, f: 4 })
  const S = SIG[kind],
    ts = lin(-4, 4, 500),
    fs = lin(-v.f, v.f, 500)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 60, y: 24, w: W * 0.42, h: H - 80 },
      [{ x: ts, y: ts.map((t) => S.x(t, v.T)), color: C.blue, label: `x(t): ${S.n}` }],
      { xlabel: 'time t [s]', xr: [-4, 4], yr: [-0.2, 1.2] },
    )
    plotBox(
      g,
      { x: 60 + W * 0.42 + 70, y: 24, w: W - (60 + W * 0.42 + 70) - 30, h: H - 80 },
      [{ x: fs, y: fs.map((f) => S.X(f, v.T)), color: C.orange, label: 'X(f)' }],
      { xlabel: 'frequency f [Hz]', xr: [-v.f, v.f] },
    )
  }
  return (
    <Lab2D
      title="Continuous-time Fourier transform pairs"
      sub="narrow in time ⇔ wide in frequency: the duration–bandwidth trade-off"
      draw={draw}
      readout={`X(f)=\\int x(t)e^{-j2\\pi ft}dt\\quad X(0)=\\int x\\,dt=${fmt(S.X(0, v.T), 3)}\\quad x(0)=\\int X\\,df=${fmt(S.x(0, v.T), 1)}\\quad \\text{bandwidth }\\propto ${S.bw(v.T)}`}
      controls={
        <>
          <Choice
            label="Transform pair"
            value={kind}
            onChange={setKind}
            options={[
              ['rect', 'Rectangle ⇔ sinc'],
              ['tri', 'Triangle ⇔ sinc²'],
              ['gauss', 'Gaussian ⇔ Gaussian'],
              ['exp', 'e^{−|t|} ⇔ Lorentzian'],
            ]}
          />
          <Slider
            label="T"
            name="time scale"
            def="Duration parameter of the pulse."
            value={v.T}
            min={0.2}
            max={3}
            step={0.05}
            unit=" s"
            onChange={(q) => set('T', q)}
          />
          <Slider
            label="f_{max}"
            name="frequency span"
            def="Half-width of the displayed frequency axis."
            value={v.f}
            min={1}
            max={10}
            step={0.5}
            unit=" Hz"
            onChange={(q) => set('f', q)}
          />
          <Note>
            Compressing a signal in time by factor a spreads its spectrum by a: x(at) ⇔ (1/|a|) X(f/a). The
            rectangle’s sinc has slowly decaying sidelobes because the pulse has sharp edges; the triangle
            (rect ∗ rect) squares the sinc and its sidelobes fall faster; the Gaussian is its own transform
            and has no sidelobes. Always X(0) is the area of x(t), and x(0) is the area of X(f).
          </Note>
        </>
      }
    />
  )
}
