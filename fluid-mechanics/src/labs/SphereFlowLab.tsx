import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Label, Path, Pt } from '@shared/three/parts/basic'
import { fieldLine } from '@shared/three/math/field'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { sphereCd, stokesSphere } from '../lib/viscous.ts'
import { Vector } from './Vector.tsx'

const A = 1 // sphere radius in the picture

export function SphereFlowLab() {
  const [v, set] = useVals({ logRe: 2 })
  const Re = 10 ** v.logRe
  const Cd = sphereCd(Re)
  // Creeping flow is symmetric fore and aft; a wake opens behind as Re grows
  const wake = Math.min(1, Math.max(0, (v.logRe - 1) / 1.5))
  const separation = v.logRe > 4.6 ? 120 : 80 + 40 * (1 - wake)
  const field = (p: Vec3): Vec3 => {
    const r = Math.hypot(p[1], p[2])
    const [ux, ur] = stokesSphere(p[0], r, A, 1)
    return [ux, r > 0 ? (ur * p[1]) / r : 0, r > 0 ? (ur * p[2]) / r : 0]
  }
  const seeds = lin(0, 2 * Math.PI, 8)
    .slice(1)
    .flatMap((a) => [0.35, 1, 1.7].map((r): Vec3 => [-4, r * Math.cos(a), r * Math.sin(a)]))
  // Behind the sphere the lines are pushed out to the width of the wake
  const bend = (p: Vec3): Vec3 => {
    const behind = Math.min(1, Math.max(0, p[0] / A))
    const r = Math.hypot(p[1], p[2])
    const grow = r > 0 ? Math.hypot(r, wake * behind * (v.logRe > 4.6 ? 0.6 : 0.95)) / r : 1
    return [p[0], p[1] * grow, p[2] * grow]
  }
  const lines = seeds.map((s) => fieldLine(field, s, 0.12, 80, (p) => p[0] < 4).map(bend))
  const eddy = (sign: number) =>
    lin(0, 2 * Math.PI, 30).map((t): Vec3 => [
      A * (1.15 + 0.8 * wake * (1 + Math.cos(t))),
      0,
      sign * A * (0.45 + 0.3 * Math.sin(t)),
    ])
  const th = (separation * Math.PI) / 180
  const ring = lin(0, 2 * Math.PI, 40).map((a): Vec3 => [
    -A * Math.cos(th),
    A * Math.sin(th) * Math.cos(a),
    A * Math.sin(th) * Math.sin(a),
  ])
  const res = lin(-1, 5.5, 90).map((e) => 10 ** e)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const box = plotBox(
      g,
      { x: 52, y: 30, w: W - 72, h: H - 80 },
      [
        { x: res, y: res.map(sphereCd), color: C.orange, label: 'measured (fit)' },
        { x: res, y: res.map((r) => 24 / r), color: C.blue, label: 'Stokes 24/Re', dash: [4, 4] },
      ],
      {
        logx: true,
        logy: true,
        xr: [0.1, 3e5],
        yr: [0.3, 300],
        xlabel: 'Reynolds number',
        ylabel: 'drag coefficient',
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(box.X(Re), box.Y(Math.min(300, Math.max(0.3, Cd))), 6, 0, 7)
    g.fill()
  }

  return (
    <LabSplit
      title="Flow past a sphere"
      sub="streamlines: creeping flow, with a wake sketched as the Reynolds number grows"
      cam={{ dist: 9, az: -80, el: 14, target: [0.5, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`Re=${fmt(Re, Re < 10 ? 2 : 0)}\\qquad C_d=${fmt(Cd)}\\qquad C_d\\,(\\text{Stokes})=${fmt(24 / Re)}\\qquad F_D=C_d\\tfrac12\\rho U^2\\pi a^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="logRe"
            label="\log_{10}Re"
            name="Reynolds number"
            def="Reynolds number on the diameter, on a log scale: 0 means Re = 1 and 5 means Re = 100 000."
            min={-1}
            max={5.3}
            step={0.1}
          />
          <Note>
            The streamlines ahead are those of Stokes flow. The wake, the ring where the flow leaves the
            surface and its shift backwards in the drag crisis are a sketch of what experiments show.
          </Note>
        </>
      }
    >
      <Pt p={[0, 0, 0]} r={A} color="#c7d2ea" />
      {lines.map((line, i) => (
        <Path key={i} points={line} color="#4da3ff" />
      ))}
      {wake > 0.05 && (
        <>
          <Path points={ring} color="#ff5560" width={3} />
          <Path points={eddy(1)} color="#ffb347" width={2} />
          <Path points={eddy(-1)} color="#ffb347" width={2} />
        </>
      )}
      <Vector at={[-4.2, 0, 2.3]} v={[1.2, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[-3.6, 0, 2.7]}>U</Label>
      {wake > 0.05 && <Label position={[2.4, 0, -1.3]}>wake</Label>}
    </LabSplit>
  )
}
