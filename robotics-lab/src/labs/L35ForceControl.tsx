import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, plotBox } from '@shared/draw'

function sim(p: { ke: number; Fd: number; kf: number; kd: number; delay: number; mode: string }) {
  const m = 1,
    dt = 0.0001,
    T = 0.6,
    be = 20,
    keNom = 1e4,
    kp = 4000
  let x = -0.02,
    w = 0.05
  const buf: number[] = []
  const nd = Math.round(p.delay / 1000 / dt)
  const t: number[] = [],
    F: number[] = [],
    X: number[] = []
  for (let k = 0; k < T / dt; k++) {
    const Fe = x > 0 ? p.ke * x + be * w : 0
    buf.push(Fe)
    const Fm = buf.length > nd ? buf[buf.length - 1 - nd] : 0
    let u: number
    if (p.mode === 'force') u = p.Fd + p.kf * (p.Fd - Fm) - p.kd * w
    else u = kp * (p.Fd / keNom - x) - p.kd * w
    w += ((u - Fe) / m) * dt
    x += w * dt
    if (k % 10 === 0) {
      t.push(k * dt)
      F.push(Math.max(0, Math.min(Fe, 4 * Math.max(p.Fd, 1))))
      X.push(x * 1000)
    }
  }
  return { t, F, X }
}

export default function L35ForceControl() {
  const [v, set] = useVals({ mode: 'force', ke: 20000, Fd: 20, kf: 1, kd: 30, delay: 0 })
  const r = useMemo(() => sim(v), [v])
  const Fend = r.F.slice(-60).reduce((a, b) => a + b, 0) / 60
  const Fmax = Math.max(...r.F)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const m = 56,
      hh = (h - 3 * 30) / 2
    plotBox(
      g,
      { x: m, y: 20, w: w - m - 16, h: hh },
      [
        { x: r.t, y: r.t.map(() => v.Fd), color: C.green, dash: [5, 4], label: 'desired force' },
        { x: r.t, y: r.F, color: C.red, label: 'contact force F_e [N]' },
      ],
      { xlabel: '' },
    )
    plotBox(
      g,
      { x: m, y: 20 + hh + 44, w: w - m - 16, h: hh },
      [{ x: r.t, y: r.X, color: C.blue, label: 'tool position x [mm] (wall at 0)' }],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Force control against a stiff environment"
      sub="m ẍ = u − k_e x · wall at x = 0"
      draw={draw}
      readout={`F_{final}\\approx${num(Fend, 1)}\\ \\text{N}\\ (\\text{desired }${num(v.Fd, 0)})\\qquad F_{peak}=${num(Fmax, 1)}\\ \\text{N}${v.mode === 'stiff' ? `\\qquad F=\\frac{k_pk_e}{k_p+k_e}x_d` : ''}`}
      controls={
        <>
          <Choice
            label="Control method"
            value={v.mode}
            options={[
              ['force', 'force feedback'],
              ['stiff', 'stiffness (position) control'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider
            label="k_e"
            name="environment stiffness"
            def="Spring constant of the contacted surface. Foam is ~10³ N/m, steel is ≥10⁵ N/m."
            value={v.ke}
            min={1000}
            max={100000}
            step={1000}
            unit=" N/m"
            onChange={(x) => set('ke', x)}
          />
          <Slider
            label="F_d"
            name="desired contact force"
            def="Force the tool should press with."
            value={v.Fd}
            min={5}
            max={50}
            unit=" N"
            onChange={(x) => set('Fd', x)}
          />
          <Slider
            label="k_f"
            name="force-loop gain"
            def="Proportional gain on the force error in the force-feedback mode."
            value={v.kf}
            min={0}
            max={5}
            step={0.1}
            unit=""
            onChange={(x) => set('kf', x)}
          />
          <Slider
            label="k_d"
            name="velocity damping"
            def="Damping term −k_d ẋ in the controller; it takes the bounce out of the contact."
            value={v.kd}
            min={0}
            max={100}
            unit=""
            onChange={(x) => set('kd', x)}
          />
          <Slider
            label="delay"
            name="force-sensor delay"
            def="Latency of the force measurement. With a stiff wall even a few ms makes the force loop unstable."
            value={v.delay}
            min={0}
            max={8}
            step={0.5}
            unit=" ms"
            onChange={(x) => set('delay', x)}
          />
          <Note>
            Force feedback hits the right force on any surface but gets bouncy and unstable on stiff walls
            with delay. Stiffness control is gentle but its force depends on k_e (it is tuned for k_e = 10⁴):
            change k_e and the force is wrong. Compliance trades accuracy for safety.
          </Note>
        </>
      }
    />
  )
}
