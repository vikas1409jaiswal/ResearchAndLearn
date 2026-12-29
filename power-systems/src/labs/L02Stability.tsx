import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const Pre = 2.0,
  Post = 1.5,
  H = 5,
  f = 50
// machine against infinite bus: (H/(pi f)) d2δ/dt2 = Pm - Pmax sinδ ; fault at t=0 cleared at tc
function sim(Pm: number, Pf: number, tc: number, T = 2) {
  const dt = 0.002,
    N = Math.round(T / dt),
    k = (Math.PI * f) / H,
    d0 = Math.asin(Pm / Pre)
  let d = d0,
    w = 0,
    unstable = false,
    maxd = d0
  const ts: number[] = [],
    ds: number[] = []
  const dmax = Math.PI - Math.asin(Math.min(1, Pm / Post))
  for (let i = 0; i <= N; i++) {
    const t = i * dt
    ts.push(t)
    ds.push((d * 180) / Math.PI)
    maxd = Math.max(maxd, d)
    if (d > dmax && w > 0) {
      unstable = true
    }
    const Pk = t < tc ? Pf : Post
    const acc = (dd: number) => k * (Pm - Pk * Math.sin(dd))
    // RK2 (midpoint)
    const wm = w + 0.5 * dt * acc(d),
      dm = d + 0.5 * dt * w
    d += dt * wm
    w += dt * acc(dm)
  }
  return { ts, ds, unstable, d0, dmax }
}
export default function L02Stability() {
  const [Pm, setPm] = useState(0.8),
    [sev, setSev] = useState(0.25),
    [tc, setTc] = useState(0.2)
  const Pf = sev * Pre
  const r = sim(Pm, Pf, tc)
  let tcrit = 0
  for (let x = 0; x <= 1; x += 0.01) {
    if (sim(Pm, Pf, x).unstable) break
    tcrit = x
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const half = (w - 150) / 2
    const dd: number[] = [],
      pre: number[] = [],
      fa: number[] = [],
      po: number[] = []
    for (let d = 0; d <= 180; d += 2) {
      dd.push(d)
      const s = Math.sin((d * Math.PI) / 180)
      pre.push(Pre * s)
      fa.push(Pf * s)
      po.push(Post * s)
    }
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 30, w: half, h: h - 100 },
      [
        { x: dd, y: pre, color: C.green, label: 'pre-fault' },
        { x: dd, y: fa, color: C.red, label: 'during fault' },
        { x: dd, y: po, color: C.blue, label: 'post-fault' },
        { x: [0, 180], y: [Pm, Pm], color: C.orange, dash: [5, 4], label: '' },
      ],
      { xr: [0, 180], yr: [0, 2.2], xlabel: 'rotor angle δ (°)', ylabel: 'electrical power (pu)' },
    )
    const dg = (r.dmax * 180) / Math.PI
    g.strokeStyle = C.yellow
    g.setLineDash([3, 3])
    g.beginPath()
    g.moveTo(X(dg), Y(0))
    g.lineTo(X(dg), Y(Pm))
    g.stroke()
    g.setLineDash([])
    text(g, 'δmax', X(dg) - 14, Y(0) - 6, C.yellow, 11)
    text(g, 'Pm', 66, Y(Pm) - 4, C.orange, 11)
    const { X: X2, Y: Y2 } = plotBox(
      g,
      { x: 110 + half, y: 30, w: half, h: h - 100 },
      [
        { x: r.ts, y: r.ds.map((v) => Math.min(v, 400)), color: r.unstable ? C.red : C.green, label: 'δ(t)' },
        { x: [0, 2], y: [dg, dg], color: C.yellow, dash: [4, 4], label: '' },
      ],
      { xr: [0, 2], yr: [0, 360], xlabel: 't (s)', ylabel: 'δ (°)' },
    )
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(X2(tc), Y2(0))
    g.lineTo(X2(tc), Y2(360))
    g.stroke()
    text(g, 'cleared', X2(tc) + 4, Y2(340), C.axis, 11)
    text(
      g,
      r.unstable ? 'UNSTABLE — loses synchronism' : 'STABLE — swings and settles',
      70,
      22,
      r.unstable ? C.red : C.green,
      15,
    )
  }
  return (
    <Lab2D
      title="Transient stability — swing equation and fault clearing"
      sub="one machine against an infinite bus (H = 5 s, 50 Hz); pre-fault Pmax = 2.0, post-fault Pmax = 1.5 pu"
      draw={draw}
      readout={`\\frac{H}{\\pi f}\\frac{d^2\\delta}{dt^2}=P_m-P_{max}\\sin\\delta\\quad \\delta_0=${((r.d0 * 180) / Math.PI).toFixed(1)}^\\circ\\quad \\delta_{max}=${((r.dmax * 180) / Math.PI).toFixed(0)}^\\circ\\quad t_{crit}\\approx${tcrit.toFixed(2)}\\text{ s}`}
      controls={
        <>
          <Slider
            label="P_m"
            value={Pm}
            min={0.4}
            max={1.3}
            step={0.05}
            unit=" pu"
            name="mechanical input power"
            def="Turbine power, constant over the swing."
            onChange={setPm}
          />
          <Slider
            label="sev"
            value={sev}
            min={0}
            max={0.6}
            step={0.05}
            unit=""
            name="fault severity"
            def="Power transferable during the fault as a fraction of the pre-fault maximum; 0 is a solid three-phase fault at the terminals."
            onChange={setSev}
          />
          <Slider
            label="t_c"
            value={tc}
            min={0.02}
            max={0.6}
            step={0.01}
            unit=" s"
            name="clearing time"
            def="Time at which the breakers clear the fault."
            onChange={setTc}
          />
          <Note>
            While the fault lasts, electrical power falls below the turbine power, so the rotor accelerates.
            If the fault is cleared in time the decelerating area (above P_m) can absorb the kinetic energy
            gained (<b>equal-area criterion</b>). Delay clearing past t_crit and the rotor runs past δmax and
            the machine pulls out of step.
          </Note>
        </>
      }
    />
  )
}
