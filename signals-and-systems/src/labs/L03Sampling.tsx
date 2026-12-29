import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L03Sampling() {
  const [f, setF] = useState(3),
    [fs, setFs] = useState(10),
    [recon, setRecon] = useState(true)
  const alias = Math.abs(f - fs * Math.round(f / fs))
  const aliased = f > fs / 2
  const t: number[] = [],
    x: number[] = [],
    xr: number[] = []
  const T0 = 2
  const samples: [number, number][] = []
  for (let n = 0; n <= T0 * fs; n++) samples.push([n / fs, Math.sin(2 * Math.PI * f * (n / fs))])
  for (let i = 0; i <= 600; i++) {
    const tt = (i / 600) * T0
    t.push(tt)
    x.push(Math.sin(2 * Math.PI * f * tt))
    let s = 0
    for (const [tn, xn] of samples) {
      const a = Math.PI * fs * (tt - tn)
      s += xn * (Math.abs(a) < 1e-9 ? 1 : Math.sin(a) / a)
    }
    xr.push(s)
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 90, h: (H - 120) * 0.6 },
      [
        { x: t, y: x, color: '#3a4a6b', label: 'original' },
        ...(recon ? [{ x: t, y: xr, color: aliased ? C.red : C.green, label: 'reconstructed (sinc)' }] : []),
      ],
      { xr: [0, T0], yr: [-1.3, 1.3], xlabel: 'time (s)' },
    )
    g.fillStyle = C.orange
    samples.forEach(([tn, xn]) => {
      g.beginPath()
      g.arc(X(tn), Y(xn), 4, 0, 7)
      g.fill()
    })
    // spectrum
    const hy = 24 + (H - 120) * 0.6 + 50,
      hh = H - hy - 40
    const sp = plotBox(
      g,
      { x: 60, y: hy, w: W - 90, h: hh },
      [{ x: [0, fs * 1.5], y: [0, 0], color: C.axis }],
      { xr: [0, fs * 1.5], yr: [0, 1.2], xlabel: 'frequency (Hz) — spectrum of the samples' },
    )
    const bar = (fr: number, col: string, lab: string) => {
      if (fr > fs * 1.5) return
      g.strokeStyle = col
      g.lineWidth = 4
      g.beginPath()
      g.moveTo(sp.X(fr), sp.Y(0))
      g.lineTo(sp.X(fr), sp.Y(1))
      g.stroke()
      text(g, lab, sp.X(fr) + 5, sp.Y(1) + 4, col, 11)
    }
    bar(f, C.blue, 'f')
    bar(fs - f, '#3a4a6b', 'fs−f')
    bar(fs + f, '#3a4a6b', 'fs+f')
    bar(Math.abs(fs - f), aliased ? C.red : '#3a4a6b', '')
    g.strokeStyle = C.yellow
    g.setLineDash([4, 3])
    g.beginPath()
    g.moveTo(sp.X(fs / 2), sp.Y(0))
    g.lineTo(sp.X(fs / 2), sp.Y(1.2))
    g.stroke()
    g.setLineDash([])
    text(g, 'Nyquist fs/2', sp.X(fs / 2) + 4, sp.Y(1.15), C.yellow, 11)
    if (aliased) text(g, `ALIASED → appears at ${alias.toFixed(1)} Hz`, W / 2, 40, C.red, 15, 'center')
  }
  return (
    <Lab2D
      title="Sampling and aliasing"
      sub="orange dots are the samples; the dashed grey wave is the original"
      draw={draw}
      readout={`f_s\\ge2f_{max}\\ (\\text{Nyquist})\\quad f=${f}\\ \\text{Hz},\\ f_s=${fs}\\ \\text{Hz}\\quad ${aliased ? `\\text{aliased to }${alias.toFixed(1)}\\ \\text{Hz}` : '\\text{perfectly reconstructable}'}`}
      controls={
        <>
          <Slider
            label="f"
            value={f}
            min={0.5}
            max={15}
            step={0.5}
            unit=" Hz"
            name="signal frequency"
            def="Frequency of the sine wave being sampled."
            onChange={setF}
          />
          <Slider
            label="f_s"
            value={fs}
            min={2}
            max={30}
            step={1}
            unit=" Hz"
            name="sampling rate"
            def="Number of samples per second. Must exceed twice the highest signal frequency."
            onChange={setFs}
          />
          <Btn on={recon} onClick={() => setRecon(!recon)}>
            Show reconstruction {recon ? 'ON' : 'OFF'}
          </Btn>
          <Note>
            Push f past fs/2: the reconstruction becomes a slower sine at |f − k·fs| — an alias. That is why
            ADCs put an anti-aliasing low-pass filter in front of the sampler.
          </Note>
        </>
      }
    />
  )
}
