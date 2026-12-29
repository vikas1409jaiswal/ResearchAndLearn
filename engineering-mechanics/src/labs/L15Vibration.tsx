import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L15Vibration() {
  const [v, set] = useVals({ m: 2, k: 800, c: 12, r: 0.8 })
  const wn = Math.sqrt(v.k / v.m),
    z = v.c / (2 * Math.sqrt(v.k * v.m)),
    wd = wn * Math.sqrt(Math.max(0, 1 - z * z))
  const x = (t: number) =>
    z < 1
      ? Math.exp(-z * wn * t) * (Math.cos(wd * t) + ((z * wn) / wd) * Math.sin(wd * t))
      : z === 1
        ? (1 + wn * t) * Math.exp(-wn * t)
        : (() => {
            const s = Math.sqrt(z * z - 1),
              a = -wn * (z - s),
              b = -wn * (z + s)
            return (a * Math.exp(b * t) - b * Math.exp(a * t)) / (a - b)
          })()
  const Tmax = Math.min(4, 6 / Math.max(z * wn, 0.5)),
    ts = lin(0, Tmax, 500)
  const M = (r: number) => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2)
  const rs = lin(0, 3, 300)
  const dec = z < 1 ? (2 * Math.PI * z) / Math.sqrt(1 - z * z) : NaN
  const regime = z < 1 ? 'underdamped' : z === 1 ? 'critically damped' : 'overdamped'
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const env = ts.map((t) => Math.exp(-z * wn * t))
    plotBox(
      g,
      { x: 60, y: 24, w: W * 0.45, h: H - 80 },
      [
        { x: ts, y: ts.map(x), color: C.blue, label: 'free vibration x(t)/x₀' },
        ...(z < 1
          ? [
              { x: ts, y: env, color: C.axis, dash: [4, 4] },
              { x: ts, y: env.map((e) => -e), color: C.axis, dash: [4, 4] },
            ]
          : []),
      ],
      { xlabel: 't [s]', xr: [0, Tmax], yr: [-1.1, 1.1] },
    )
    const { X, Y } = plotBox(
      g,
      { x: 60 + W * 0.45 + 70, y: 24, w: W - (60 + W * 0.45 + 70) - 30, h: H - 80 },
      [{ x: rs, y: rs.map((q) => Math.min(M(q), 10)), color: C.orange, label: 'magnification X/(F₀/k)' }],
      { xlabel: 'frequency ratio r = ω/ωn', xr: [0, 3], yr: [0, 10] },
    )
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(v.r), Y(Math.min(M(v.r), 10)), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Single-degree-of-freedom vibration"
      sub="free decay and forced response: m ẍ + c ẋ + k x = F₀ cos ωt"
      draw={draw}
      readout={`\\omega_n=\\sqrt{k/m}=${fmt(wn, 2)}\\ \\text{rad/s}\\ (${fmt(wn / (2 * Math.PI), 2)}\\ \\text{Hz})\\quad \\zeta=\\dfrac{c}{2\\sqrt{km}}=${fmt(z, 3)}\\ (\\text{${regime}})\\quad \\delta=${Number.isFinite(dec) ? fmt(dec, 2) : '—'}\\quad M(r)=${fmt(M(v.r), 2)}\\quad M_{peak}\\approx\\dfrac1{2\\zeta}=${fmt(1 / (2 * z), 1)}`}
      controls={
        <>
          <Slider
            label="m"
            name="mass"
            def="Mass."
            value={v.m}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(q) => set('m', q)}
          />
          <Slider
            label="k"
            name="stiffness"
            def="Spring stiffness."
            value={v.k}
            min={100}
            max={3000}
            step={50}
            unit=" N/m"
            onChange={(q) => set('k', q)}
          />
          <Slider
            label="c"
            name="damping coefficient"
            def="Viscous damping coefficient."
            value={v.c}
            min={0.5}
            max={120}
            step={0.5}
            unit=" N·s/m"
            onChange={(q) => set('c', q)}
          />
          <Slider
            label="r"
            name="frequency ratio"
            def="Forcing frequency divided by the natural frequency (marker on the right plot)."
            value={v.r}
            min={0}
            max={3}
            step={0.02}
            unit=""
            onChange={(q) => set('r', q)}
          />
          <Note>
            Free vibration: ω_n = √(k/m) sets the pace; the damping ratio ζ decides the shape — below 1 it
            rings and decays inside an e^(−ζω_nt) envelope (logarithmic decrement δ = 2πζ/√(1−ζ²)), at 1 it
            returns fastest without overshoot, above 1 it creeps back. Forced vibration: the steady amplitude
            relative to the static deflection F₀/k is M = 1/√[(1−r²)² + (2ζr)²]: it peaks near r = 1 at about
            1/2ζ (resonance), is 1 for slow forcing and falls below 1 for r above √2 (the basis of vibration
            isolation).
          </Note>
        </>
      }
    />
  )
}
