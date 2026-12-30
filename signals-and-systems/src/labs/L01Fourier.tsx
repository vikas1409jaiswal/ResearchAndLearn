import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Wave = 'square' | 'saw' | 'triangle'
/** Fourier coefficient b_n for a unit-amplitude wave of period 2π. */
const coef = (w: Wave, n: number): number => {
  if (w === 'square') return n % 2 ? 4 / (Math.PI * n) : 0
  if (w === 'saw') return ((n % 2 ? 1 : -1) * 2) / (Math.PI * n)
  return n % 2 ? ((((n - 1) / 2) % 2 ? -1 : 1) * 8) / (Math.PI * Math.PI * n * n) : 0
}
const ideal = (w: Wave, x: number): number => {
  const u = ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  if (w === 'square') return u < Math.PI ? 1 : -1
  if (w === 'saw')
    return (() => {
      const v = (((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
      return v / Math.PI - 1
    })()
  void u
  return (2 / Math.PI) * Math.asin(Math.sin(x))
}
export default function L01Fourier() {
  const [wave, setWave] = useState<Wave>('square')
  const [N, setN] = useState(5)
  const xs: number[] = [],
    ys: number[] = [],
    ref: number[] = []
  for (let i = 0; i <= 500; i++) {
    const x = (i / 500) * 4 * Math.PI
    let s = 0
    for (let n = 1; n <= N; n++) s += coef(wave, n) * Math.sin(n * x)
    xs.push(x / Math.PI)
    ys.push(s)
    ref.push(ideal(wave, x))
  }
  const harm: number[] = [],
    hy: number[] = []
  for (let n = 1; n <= 25; n++) {
    harm.push(n)
    hy.push(Math.abs(coef(wave, n)))
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const h1 = (H - 110) * 0.58
    plotBox(
      g,
      { x: 60, y: 24, w: W - 90, h: h1 },
      [
        { x: xs, y: ref, color: '#3a4a6b', label: 'ideal' },
        { x: xs, y: ys, color: C.orange, label: `${N} harmonics` },
      ],
      { xr: [0, 4], xlabel: 't / π', yr: [-1.5, 1.5] },
    )
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24 + h1 + 40, w: W - 90, h: H - 110 - h1 - 10 },
      [{ x: [0, 26], y: [0, 0], color: C.axis }],
      { xr: [0, 26], yr: [0, 1.4], xlabel: 'harmonic n (amplitude spectrum)' },
    )
    harm.forEach((n, i) => {
      g.strokeStyle = n <= N ? C.green : '#3a4a6b'
      g.lineWidth = 4
      g.beginPath()
      g.moveTo(X(n), Y(0))
      g.lineTo(X(n), Y(hy[i]))
      g.stroke()
    })
  }
  const gib = wave === 'square' ? (Math.max(...ys) - 1) / 2 : 0
  return (
    <Lab2D
      title="Fourier series synthesis"
      sub="build a periodic wave from sine harmonics"
      draw={draw}
      readout={`f(t)=\\sum_{n}b_n\\sin(nt)\\quad ${wave === 'square' ? `b_n=\\dfrac{4}{\\pi n}\\ (n\\text{ odd})\\quad \\text{overshoot (Gibbs)}=${(gib * 100).toFixed(1)}\\%` : wave === 'saw' ? 'b_n=\\dfrac{2(-1)^{n+1}}{\\pi n}' : 'b_n=\\dfrac{8(-1)^{(n-1)/2}}{\\pi^2n^2}\\ (n\\text{ odd})'}`}
      controls={
        <>
          <Choice
            label="Waveform"
            value={wave}
            options={[
              ['square', 'Square wave'],
              ['saw', 'Sawtooth'],
              ['triangle', 'Triangle'],
            ]}
            onChange={setWave}
          />
          <Slider
            label="N"
            value={N}
            min={1}
            max={25}
            step={1}
            unit=""
            name="number of harmonics"
            def="How many sine terms are added. More terms sharpen the edges."
            onChange={setN}
          />
          <Note>
            The square wave needs many harmonics because of its jump; the triangle converges quickly
            (coefficients fall as 1/n²). The ~9 % Gibbs overshoot at the jump never goes away, it only
            narrows.
          </Note>
        </>
      }
    />
  )
}
