import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

type Win = 'rect' | 'hann'
export default function L13IdealFilter() {
  const [win, setWin] = useState<Win>('rect')
  const [v, set] = useVals({ fc: 0.25, N: 31 })
  const wc = 2 * Math.PI * v.fc,
    M = (v.N - 1) / 2
  const hn = Array.from({ length: v.N }, (_, i) => {
    const n = i - M,
      s = n === 0 ? wc / Math.PI : Math.sin(wc * n) / (Math.PI * n),
      w = win === 'rect' ? 1 : 0.5 * (1 + Math.cos((Math.PI * n) / (M + 1)))
    return s * w
  })
  const ws = lin(0, Math.PI, 500)
  const H = ws.map((w) => {
    let re = 0,
      im = 0
    hn.forEach((q, i) => {
      const n = i - M
      re += q * Math.cos(w * n)
      im -= q * Math.sin(w * n)
    })
    return Math.hypot(re, im)
  })
  const dB = H.map((q) => 20 * Math.log10(Math.max(q, 1e-5)))
  const stop = H.filter((_, i) => ws[i] > wc + 0.35).reduce((a, q) => Math.max(a, q), 0),
    pass = H.filter((_, i) => ws[i] < wc - 0.35)
  const rip = pass.length ? Math.max(...pass.map((q) => Math.abs(q - 1))) : 0
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const h2 = (Hh - 110) / 2,
      w2 = W - 110
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 24, w: w2, h: h2 },
      [{ x: hn.map((_, i) => i - M), y: hn, color: C.green, label: 'truncated ideal impulse response h[n]' }],
      { xr: [-M, M] },
    )
    g.strokeStyle = C.green
    g.lineWidth = 1.5
    hn.forEach((q, i) => {
      g.beginPath()
      g.moveTo(X(i - M), Y(0))
      g.lineTo(X(i - M), Y(q))
      g.stroke()
    })
    plotBox(
      g,
      { x: 70, y: 24 + h2 + 50, w: w2, h: h2 },
      [
        { x: ws, y: dB, color: C.orange, label: '|H(e^{jω})| [dB]' },
        { x: ws, y: ws.map((w) => (w <= wc ? 0 : -80)), color: C.axis, label: 'ideal', dash: [4, 4] },
      ],
      { xlabel: 'ω [rad/sample]', xr: [0, Math.PI], yr: [-80, 10] },
    )
  }
  return (
    <Lab2D
      title="Ideal low-pass filter: truncation, Gibbs ripple and windows"
      sub="the ideal brick-wall has a non-causal, infinitely long sinc impulse response"
      draw={draw}
      readout={`h_{ideal}[n]=\\dfrac{\\sin\\omega_cn}{\\pi n}\\quad \\omega_c=${fmt(wc, 2)}\\ \\text{rad}\\quad N=${v.N}\\ \\text{taps}\\quad \\text{pass-band ripple}=${fmt(rip * 100, 1)}\\%\\quad \\text{stop-band peak}=${fmt(20 * Math.log10(Math.max(stop, 1e-5)), 0)}\\ \\text{dB}\\quad \\text{transition}\\approx\\dfrac{${win === 'rect' ? '4\\pi' : '8\\pi'}}{N}`}
      controls={
        <>
          <Choice
            label="Window"
            value={win}
            onChange={setWin}
            options={[
              ['rect', 'Rectangular truncation'],
              ['hann', 'Hann window'],
            ]}
          />
          <Slider
            label="f_c"
            name="cutoff (cycles/sample)"
            def="Cutoff frequency as a fraction of the sample rate (0.5 = Nyquist)."
            value={v.fc}
            min={0.05}
            max={0.45}
            step={0.01}
            unit=""
            onChange={(q) => set('fc', q)}
          />
          <Slider
            label="N"
            name="number of taps"
            def="Length of the FIR approximation (odd)."
            value={v.N}
            min={5}
            max={101}
            step={2}
            unit=""
            onChange={(q) => set('N', q)}
          />
          <Note>
            An ideal filter has |H| = 1 below the cutoff and 0 above, so its impulse response is a sinc:
            infinite and non-causal. Truncating to N taps (a rectangular window) convolves the ideal response
            with the window’s transform: the transition becomes finite (about 4π/N wide) and the pass/stop
            bands ripple — the Gibbs phenomenon, which is stuck near 9 % however large N is. A tapered window
            (Hann) removes the ripple (stop-band −44 dB) at the price of a transition twice as wide. Delaying
            by (N−1)/2 samples makes it causal with linear phase.
          </Note>
        </>
      }
    />
  )
}
