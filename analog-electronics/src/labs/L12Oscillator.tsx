import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

/** Wien-bridge oscillator: s² + ω0(3−K)s + ω0² = 0 with amplitude-dependent gain K_eff = K − c·v². */
export default function L12Oscillator() {
  const [v, set] = useVals({ R: 10, Cn: 16, K: 3.1, Vlim: 5 })
  const f0 = 1 / (2 * Math.PI * v.R * 1e3 * v.Cn * 1e-9),
    w0 = 2 * Math.PI * f0
  const sig = (w0 * (v.K - 3)) / 2
  const sim = useMemo(() => {
    const T = 1 / f0,
      tEnd = Math.min(40 * T, 12 / Math.max(sig, 1e-9)),
      n = 2000,
      dt = tEnd / n
    const mu = v.K - 3 > 0 ? (4 * (v.K - 3)) / (v.Vlim * v.Vlim) : 0
    const F = (x: number, y: number): [number, number] => [y, -w0 * (3 - v.K + mu * x * x) * y - w0 * w0 * x]
    let x = 1e-3,
      y = 0
    const ts: number[] = [],
      xs: number[] = []
    for (let i = 0; i <= n; i++) {
      ts.push(i * dt * 1000)
      xs.push(x)
      const k1 = F(x, y),
        k2 = F(x + (dt / 2) * k1[0], y + (dt / 2) * k1[1]),
        k3 = F(x + (dt / 2) * k2[0], y + (dt / 2) * k2[1]),
        k4 = F(x + dt * k3[0], y + dt * k3[1])
      x += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
      y += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    }
    return { ts, xs, tEnd }
  }, [f0, v.K, v.Vlim, w0, sig])
  const grows = v.K > 3,
    amp = Math.max(...sim.xs.map(Math.abs))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 70, y: 24, w: W - 110, h: H - 80 },
      [{ x: sim.ts, y: sim.xs, color: C.green, label: 'v_o(t): start-up from noise' }],
      { xlabel: 'time [ms]', ylabel: 'volts', yr: [-v.Vlim * 1.3, v.Vlim * 1.3] },
    )
  }
  return (
    <Lab2D
      title="Wien-bridge oscillator"
      sub="Barkhausen: loop gain = 1 at f₀ — start-up needs K slightly above 3, a limiter sets the amplitude"
      draw={draw}
      readout={`f_0=\\dfrac1{2\\pi RC}=${fmt(f0, 0)}\\ \\text{Hz}\\quad \\text{loop gain }A\\beta=K/3=${fmt(v.K / 3, 3)}\\quad ${grows ? `\\text{growth rate }\\sigma=\\dfrac{\\omega_0(K-3)}2=${fmt(sig, 0)}\\ \\text{s}^{-1}\\quad \\text{amplitude}\\approx${fmt(amp, 1)}\\ \\text{V}` : v.K === 3 ? '\\text{marginal}' : '\\text{decays: no oscillation}'}`}
      controls={
        <>
          <Slider
            label="R"
            name="bridge resistance"
            def="Both frequency-setting resistors."
            value={v.R}
            min={1}
            max={100}
            step={1}
            unit=" kΩ"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="C"
            name="bridge capacitance"
            def="Both frequency-setting capacitors."
            value={v.Cn}
            min={1}
            max={100}
            step={1}
            unit=" nF"
            onChange={(x) => set('Cn', x)}
          />
          <Slider
            label="K"
            name="amplifier gain"
            def="Non-inverting amplifier gain 1 + R_f/R_g. The Wien network attenuates by 1/3 at f₀."
            value={v.K}
            min={2.5}
            max={4}
            step={0.01}
            unit=""
            onChange={(x) => set('K', x)}
          />
          <Slider
            label="V_{lim}"
            name="output limit"
            def="Amplitude at which the nonlinear (limiter) gain reduction settles the loop gain to 1."
            value={v.Vlim}
            min={1}
            max={10}
            step={0.5}
            unit=" V"
            onChange={(x) => set('Vlim', x)}
          />
          <Note>
            The Wien network passes 1/3 of the signal at f₀ with zero phase shift, so the amplifier must
            supply gain K = 3 for Aβ = 1 (Barkhausen). With K below 3 any disturbance dies out; with K above 3
            it grows exponentially until a nonlinearity (diodes, lamp, FET, the rails) lowers the effective
            gain back to 3 — which fixes the amplitude. Closer to 3 means slower start-up, a purer sine; far
            above 3 means faster start-up and more distortion.
          </Note>
        </>
      }
    />
  )
}
