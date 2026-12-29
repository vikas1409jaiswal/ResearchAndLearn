import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L05Sampling() {
  const [v, set] = useVals({ f: 1500, fs: 2000 })
  const k = Math.round(v.f / v.fs),
    fa = Math.abs(v.f - k * v.fs),
    ts = lin(0, 0.004, 400),
    tn = Array.from({ length: Math.floor(0.004 * v.fs) + 1 }, (_, i) => i / v.fs),
    fr = lin(0, 4000, 400),
    ok = v.fs >= 2 * v.f
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          {
            x: ts.map((t) => t * 1000),
            y: ts.map((t) => Math.cos(2 * Math.PI * v.f * t)),
            color: C.orange,
            label: 'original tone',
          },
          {
            x: ts.map((t) => t * 1000),
            y: ts.map((t) => Math.cos(2 * Math.PI * fa * t)),
            color: C.blue,
            label: 'tone seen after sampling',
          },
          {
            x: tn.map((t) => t * 1000),
            y: tn.map((t) => Math.cos(2 * Math.PI * v.f * t)),
            color: C.green,
            label: 'samples',
          },
        ],
        opts: { xlabel: 'time [ms]', ylabel: 'amplitude', xr: [0, 4], yr: [-1.2, 1.2] },
      },
      {
        curves: [
          {
            x: fr,
            y: fr.map((f) => Math.abs(f - Math.round(f / v.fs) * v.fs)),
            color: C.orange,
            label: 'apparent frequency [Hz]',
          },
        ],
        opts: { xlabel: 'true frequency [Hz]', ylabel: 'apparent [Hz]', xr: [0, 4000] },
        mark: [v.f, fa],
      },
    ])
  }
  return (
    <Lab2D
      title="Sampling and aliasing"
      sub="a tone sampled below the Nyquist rate appears at a lower, false frequency"
      draw={draw}
      readout={`f_s\\ge2f_{max}:\\ ${ok ? '\\\\text{yes: no aliasing}' : '\\\\text{NO: aliasing}'}\\quad f_{apparent}=|f-kf_s|=${fmt(fa, 0)}\\ \\text{Hz}\\quad \\text{Nyquist rate}=${fmt(2 * v.f, 0)}\\ \\text{Hz}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="signal frequency"
            def="Frequency of the sine wave being sampled. Above half the sampling rate it shows up at a false, lower frequency."
            min={100}
            max={4000}
            step={50}
            unit=" Hz"
          />
          <Sl
            v={v}
            set={set}
            k="fs"
            label={'f_s'}
            name="sampling rate"
            def="Number of samples taken each second. It must be at least twice the signal frequency to avoid aliasing."
            min={500}
            max={8000}
            step={100}
            unit=" Hz"
          />
          <Note>
            {
              'A signal bandlimited to W is recovered exactly from samples taken at fs ≥ 2W (the Nyquist rate); the spectrum of the sampled signal is the original repeated at multiples of fs, so a tone above fs/2 folds back to |f − k fs|, where k is the nearest integer to f/fs. After sampling, the aliased tone is indistinguishable from the real one (the green samples lie on both curves). This is why an anti-aliasing low-pass filter precedes every sampler, and why practical systems sample somewhat above 2W (telephone speech: 3.4 kHz bandwidth, 8 kHz sampling).'
            }
          </Note>
        </>
      }
    />
  )
}
