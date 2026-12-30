import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Win = 'rect' | 'hann'
export default function L05Dft() {
  const [N, setN] = useState(64),
    [f1, setF1] = useState(10.5),
    [amp2, setAmp2] = useState(-40),
    [win, setWin] = useState<Win>('rect')
  const f2 = f1 + 6.3,
    a2 = 10 ** (amp2 / 20)
  const x: number[] = [],
    wv: number[] = []
  for (let n = 0; n < N; n++) {
    const w = win === 'rect' ? 1 : 0.5 * (1 - Math.cos((2 * Math.PI * n) / (N - 1)))
    wv.push(w)
    x.push(w * (Math.sin((2 * Math.PI * f1 * n) / N) + a2 * Math.sin((2 * Math.PI * f2 * n) / N)))
  }
  const M = 1024,
    fr: number[] = [],
    mag: number[] = []
  let peak = 1e-12
  const raw: number[] = []
  for (let k = 0; k <= M / 2; k++) {
    let re = 0,
      im = 0
    for (let n = 0; n < N; n++) {
      const ph = (2 * Math.PI * k * n) / M
      re += x[n] * Math.cos(ph)
      im -= x[n] * Math.sin(ph)
    }
    const m = Math.hypot(re, im)
    raw.push(m)
    peak = Math.max(peak, m)
  }
  for (let k = 0; k <= M / 2; k++) {
    fr.push((k * N) / M)
    mag.push(Math.max(-100, 20 * Math.log10(raw[k] / peak + 1e-9)))
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const t = Array.from({ length: N }, (_, i) => i)
    plotBox(
      g,
      { x: 70, y: 24, w: w - 110, h: (h - 130) * 0.4 },
      [{ x: t, y: x, color: C.cyan, label: 'windowed samples' }],
      { xr: [0, N - 1], yr: [-1.2, 1.2], xlabel: 'n' },
    )
    const top = 24 + (h - 130) * 0.4 + 56
    plotBox(
      g,
      { x: 70, y: top, w: w - 110, h: h - top - 56 },
      [{ x: fr, y: mag, color: C.orange, label: 'spectrum (dB rel. peak)' }],
      {
        xr: [0, Math.min(N / 2, 32)],
        yr: [-100, 5],
        xlabel: 'frequency (bins of the N-point DFT)',
        ylabel: 'dB',
      },
    )
  }
  return (
    <Lab2D
      title="DFT leakage and windowing"
      sub="two tones; the weak second tone can be hidden by the strong tone's spectral leakage"
      draw={draw}
      readout={`X[k]=\\sum_{n=0}^{N-1}w[n]x[n]e^{-j2\\pi kn/N}\\quad f_1=${f1.toFixed(1)}\\text{ bins},\\ f_2=${f2.toFixed(1)}\\text{ bins at }${amp2}\\text{ dB}\\quad \\text{window: ${win === 'rect' ? 'rectangular (−13 dB sidelobes)' : 'Hann (−31 dB sidelobes)'}}`}
      controls={
        <>
          <Choice
            label="Window"
            value={win}
            options={[
              ['rect', 'Rectangular window'],
              ['hann', 'Hann window'],
            ]}
            onChange={setWin}
          />
          <Slider
            label="N"
            value={N}
            min={32}
            max={128}
            step={8}
            unit=" samples"
            name="record length"
            def="Number of samples analysed; frequency resolution is fs/N."
            onChange={setN}
          />
          <Slider
            label="f_1"
            value={f1}
            min={8}
            max={14}
            step={0.1}
            unit=" bins"
            name="first tone frequency"
            def="In units of the DFT bin spacing. A whole number fits the record exactly; a fraction leaks."
            onChange={setF1}
          />
          <Slider
            label="A_2"
            value={amp2}
            min={-70}
            max={-10}
            step={5}
            unit=" dB"
            name="second tone level"
            def="Amplitude of the weaker tone relative to the first."
            onChange={setAmp2}
          />
          <Note>
            Cutting the signal into N samples multiplies it by a rectangular window, which smears each tone
            into a sinc pattern with −13 dB sidelobes. With a non-integer number of cycles in the record, the
            weak tone can vanish under that leakage. The Hann window trades a wider main lobe for much lower
            sidelobes — the usual compromise between resolution and dynamic range.
          </Note>
        </>
      }
    />
  )
}
