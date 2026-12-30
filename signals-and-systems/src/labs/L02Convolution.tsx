import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Sig = 'rect' | 'tri' | 'exp'
const sig = (k: Sig, t: number): number =>
  k === 'rect'
    ? t >= 0 && t <= 1
      ? 1
      : 0
    : k === 'tri'
      ? t >= 0 && t <= 1
        ? 1 - t
        : 0
      : t >= 0
        ? Math.exp(-2 * t)
        : 0
export default function L02Convolution() {
  const [x, setX] = useState<Sig>('rect'),
    [h, setH] = useState<Sig>('exp'),
    [t0, setT0] = useState(1)
  const dt = 0.01,
    T = 4
  const ts: number[] = [],
    xs: number[] = [],
    hs: number[] = [],
    conv: number[] = []
  for (let t = -1; t <= T; t += dt) {
    ts.push(t)
    xs.push(sig(x, t))
    hs.push(sig(h, t))
  }
  const y = (tt: number) => {
    let s = 0
    for (let tau = -1; tau <= T; tau += dt) s += sig(x, tau) * sig(h, tt - tau) * dt
    return s
  }
  for (const t of ts) conv.push(y(t))
  const taus: number[] = [],
    prod: number[] = [],
    hflip: number[] = []
  for (let tau = -1; tau <= T; tau += dt) {
    taus.push(tau)
    hflip.push(sig(h, t0 - tau))
    prod.push(sig(x, tau) * sig(h, t0 - tau))
  }
  const yv = y(t0)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const hh = (H - 120) / 2,
      pw = (W - 130) / 2
    plotBox(
      g,
      { x: 60, y: 24, w: pw, h: hh },
      [
        { x: ts, y: xs, color: C.blue, label: 'x(τ)' },
        { x: taus, y: hflip, color: C.orange, label: 'h(t−τ)' },
      ],
      { xr: [-1, T], yr: [0, 1.2] },
    )
    plotBox(
      g,
      { x: 60, y: 24 + hh + 40, w: pw, h: hh },
      [{ x: taus, y: prod, color: C.green, label: 'x(τ)h(t−τ)  (area = y(t))' }],
      { xr: [-1, T], yr: [0, 1.2], xlabel: 'τ' },
    )
    const { X, Y } = plotBox(
      g,
      { x: 100 + pw, y: 24, w: pw, h: H - 80 },
      [{ x: ts, y: conv, color: C.red, label: 'y = x∗h' }],
      { xr: [-1, T], yr: [0, Math.max(0.5, ...conv) * 1.2], xlabel: 't' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(t0), Y(yv), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Convolution — flip, slide, multiply, integrate"
      sub="y(t) = ∫ x(τ) h(t − τ) dτ"
      draw={draw}
      readout={`y(t_0)=\\int x(\\tau)h(t_0-\\tau)d\\tau=${yv.toFixed(3)}\\quad t_0=${t0.toFixed(2)}`}
      controls={
        <>
          <Choice
            label="Signal x"
            value={x}
            options={[
              ['rect', 'x: rectangle'],
              ['tri', 'x: ramp-down'],
              ['exp', 'x: e^(−2t)'],
            ]}
            onChange={setX}
          />
          <Choice
            label="Impulse response h"
            value={h}
            options={[
              ['rect', 'h: rectangle'],
              ['tri', 'h: ramp-down'],
              ['exp', 'h: e^(−2t)'],
            ]}
            onChange={setH}
          />
          <Slider
            label="t"
            value={t0}
            min={-1}
            max={4}
            step={0.05}
            unit=" s"
            name="output time"
            def="The flipped impulse response h(t−τ) slides along; the green overlap area is y(t)."
            onChange={setT0}
          />
          <Note>
            Slide t and watch the overlap area (green) trace out the output (red). Convolving two rectangles
            gives a triangle; a rectangle through an RC-like exponential gives the familiar charge/discharge
            shape.
          </Note>
        </>
      }
    />
  )
}
