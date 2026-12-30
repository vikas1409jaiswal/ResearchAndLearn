import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { impeller } from '../lib/flow.ts'
import { Vector } from './Vector.tsx'

const OUT = 2 // outlet radius in the picture
const IN = 0.7
const BLADES = 8

export default function L17Turbomachine() {
  const [v, set] = useVals({ N: 1450, r2: 0.15, b2: 0.02, beta: 25, Q: 0.05 })
  const r = impeller(v.N, v.r2, v.b2, v.beta, v.Q)
  const clock = useClock(8)
  const spin = (clock.t * Math.PI) / 4
  const beta = (v.beta * Math.PI) / 180
  // A blade that meets the rim at the angle beta to the tangent: a log spiral for this angle. Near 90° it is
  // radial; the wrap is limited so that very flat angles stay readable. The wheel turns anticlockwise.
  const wrap = (s: number) => {
    const radius = IN + (OUT - IN) * s
    const t = Math.tan(beta)
    const angle = Math.abs(t) > 1e3 ? 0 : Math.log(OUT / radius) / t
    return Math.max(-1.6, Math.min(1.6, angle))
  }
  const blade = (k: number): Vec3[][] =>
    [0, 0.45].map((z) =>
      lin(0, 1, 16).map((s): Vec3 => {
        const radius = IN + (OUT - IN) * s,
          a = spin + (k * 2 * Math.PI) / BLADES + wrap(s)
        return [radius * Math.cos(a), radius * Math.sin(a), z]
      }),
    )
  const ring = (radius: number, z: number) =>
    arcPoints(radius, 0, 2 * Math.PI).map(([x, y]): Vec3 => [x, y, z])
  // The outlet triangle at the lowest point of the rim: tangent there is +x, radial is −y
  const k = 2.2 / Math.max(r.u2, Math.abs(r.Vt), r.Vr)
  const tip: Vec3 = [0, -OUT, 0.55]
  const Qs = lin(0, 0.12, 40)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const curve = (b: number) => Qs.map((q) => impeller(v.N, v.r2, v.b2, b, q).H)
    plotBox(
      g,
      { x: 52, y: 40, w: W - 72, h: H - 90 },
      [
        { x: Qs, y: curve(25), color: C.blue, label: 'β 25°' },
        { x: Qs, y: curve(90), color: C.green, label: 'β 90°' },
        { x: Qs, y: curve(155), color: C.red, label: 'β 155°' },
        { x: [v.Q], y: [r.H], color: C.yellow, label: 'now' },
      ],
      { xlabel: 'Q [m³/s]', ylabel: 'ideal head H [m]' },
    )
    const x = 52 + (v.Q / 0.12) * (W - 72)
    text(g, `H = ${fmt(r.H, 1)} m at Q = ${fmt(v.Q, 3)}`, Math.min(x, W - 160), 22, C.yellow, 12)
  }

  return (
    <LabSplit
      title="Impeller with its outlet velocity triangle"
      sub="green: blade speed u · orange: velocity relative to the blade · red: absolute velocity"
      cam={{ dist: 9, az: -90, el: 62, target: [0.4, -0.6, 0] }}
      grid={false}
      draw={draw}
      readout={`u_2=${fmt(r.u2, 1)}\\ \\text{m/s}\\quad V_{r2}=\\dfrac{Q}{2\\pi r_2b_2}=${fmt(r.Vr)}\\quad V_{\\theta2}=u_2-\\dfrac{V_{r2}}{\\tan\\beta_2}=${fmt(r.Vt, 1)}\\quad H=\\dfrac{u_2V_{\\theta2}}{g}=${fmt(r.H, 1)}\\ \\text{m}\\quad P=${fmt(r.power / 1000)}\\ \\text{kW}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="N"
            label="N"
            name="speed"
            def="Speed of the impeller in revolutions per minute."
            min={500}
            max={3000}
            step={50}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="r2"
            label="r_2"
            name="outlet radius"
            def="Radius at the blade tips."
            min={0.05}
            max={0.4}
            step={0.01}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="b2"
            label="b_2"
            name="outlet width"
            def="Width of the passage at the outlet."
            min={0.005}
            max={0.06}
            step={0.005}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="beta"
            label="\beta_2"
            name="blade angle"
            def="Angle of the blade at the rim, from the tangent. Below 90° the blade is swept back."
            min={15}
            max={165}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="Q"
            label="Q"
            name="flow rate"
            def="Volume flowing through the impeller."
            min={0.005}
            max={0.12}
            step={0.005}
            unit=" m³/s"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            This is the ideal head. A real pump loses part of it to friction, shock at entry and slip.
          </Note>
        </>
      }
    >
      {Array.from({ length: BLADES }, (_, i) => (
        <GridSurface key={i} rows={blade(i)} color={() => '#e8c36a'} />
      ))}
      <Path points={ring(OUT, 0)} width={2} />
      <Path points={ring(IN, 0)} width={2} />
      <Vector at={tip} v={[r.u2 * k, 0, 0]} color="#3ddc84" th={0.04} />
      <Vector at={tip} v={[r.Vt * k, -r.Vr * k, 0]} color="#ff5560" th={0.04} />
      <Vector
        at={[tip[0] + r.u2 * k, tip[1], tip[2]]}
        v={[(r.Vt - r.u2) * k, -r.Vr * k, 0]}
        color="#ffb347"
        th={0.03}
      />
      <Label position={[r.u2 * k + 0.3, -OUT, 0.6]}>u₂</Label>
      <Label position={[r.Vt * k * 0.5 - 0.3, -OUT - r.Vr * k * 0.5 - 0.25, 0.6]}>V₂</Label>
      <Label position={[0, 0, 0.6]}>inlet (eye)</Label>
    </LabSplit>
  )
}
