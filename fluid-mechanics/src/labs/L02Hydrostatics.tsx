import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label, Path, Pt } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { G, WATER, gate } from '../lib/statics.ts'
import { Vector } from './Vector.tsx'

const S = 0.5 // picture units for one metre
const TOP = 4 // height of the free surface in the picture

export default function L02Hydrostatics() {
  const [v, set] = useVals({ d: 1, L: 4, th: 60, b: 3 })
  const r = gate(v.d, v.L, v.th, v.b)
  const s = Math.sin((v.th * Math.PI) / 180),
    c = Math.cos((v.th * Math.PI) / 180)
  const n: Vec3 = [s, 0, c] // from the water into the gate
  const half = (v.b * S) / 2
  /** The point of the gate at distance a along it from its top edge, at y across it. */
  const on = (a: number, y: number): Vec3 => [a * c * S, y, TOP - (v.d + a * s) * S]
  /** Length of the pressure arrow at a depth: the deepest gate reaches 1.6 units. */
  const long = (a: number) => ((v.d + a * s) / 12) * 2.2
  const tail = (a: number, y: number): Vec3 => {
    const p = on(a, y),
      l = long(a)
    return [p[0] - n[0] * l, p[1], p[2] - n[2] * l]
  }
  const along = lin(0, v.L, 6)
  const sheet: Vec3[][] = along.map((a) => [on(a, -half), on(a, half)])
  const prism: Vec3[][] = along.map((a) => [tail(a, -half), tail(a, half)])
  const cp = r.ycp - v.d / s,
    cg = r.ybar - v.d / s

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const a = lin(0, v.L, 30)
    const p = a.map((x) => (WATER * G * (v.d + x * s)) / 1000)
    const box = plotBox(
      g,
      { x: 52, y: 40, w: W - 72, h: H - 90 },
      [{ x: a, y: p, color: C.green, label: 'pressure' }],
      {
        xr: [0, v.L],
        yr: [0, p[p.length - 1] * 1.15],
        xlabel: 'distance down the gate [m]',
        ylabel: 'p [kPa]',
      },
    )
    for (const [x, color, name] of [
      [cg, C.orange, 'centroid'],
      [cp, C.red, 'centre of pressure'],
    ] as const) {
      g.strokeStyle = color
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(box.X(x), box.Y(0))
      g.lineTo(box.X(x), box.Y((WATER * G * (v.d + x * s)) / 1000))
      g.stroke()
      text(g, name, 60, name === 'centroid' ? 20 : 34, color, 12)
    }
  }

  return (
    <LabSplit
      title="Hydrostatic force on a submerged gate"
      sub="rectangular gate with water on one side, and its pressure prism"
      cam={{ dist: 8, az: -65, el: 14, target: [0, 0, 2.6] }}
      grid={false}
      draw={draw}
      readout={`F=\\rho g h_c A=${fmt(r.F / 1000, 1)}\\ \\text{kN}\\qquad h_c=${fmt(r.hc, 2)}\\ \\text{m}\\qquad y_{cp}-\\bar y=\\dfrac{I}{A\\bar y}=${fmt(r.ycp - r.ybar, 3)}\\ \\text{m},\\ \\ h_{cp}=${fmt(r.hcp, 2)}\\ \\text{m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="d"
            label="d"
            name="top-edge depth"
            def="Depth of the upper edge of the gate below the free surface."
            min={0}
            max={6}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="gate length"
            def="Length of the gate measured along its slope."
            min={1}
            max={6}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="th"
            label="\theta"
            name="gate angle"
            def="Angle of the gate from the horizontal; 90° is a vertical wall."
            min={20}
            max={90}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="gate width"
            def="Width of the gate. It changes the force but not where it acts."
            min={0.5}
            max={6}
            step={0.1}
            unit=" m"
          />
          <Note>
            The green arrows grow with depth, and the wedge they fill is the pressure prism. The red point,
            where the resultant acts, is below the orange centroid and closes on it as the gate sinks.
          </Note>
        </>
      }
    >
      <Box size={[4, 3.6, 0.02]} position={[-0.6, 0, TOP]} color="#4da3ff" opacity={0.18} />
      <GridSurface rows={sheet} color={() => '#e8c36a'} />
      <GridSurface rows={prism} color={() => '#3ddc84'} opacity={0.3} />
      {along.flatMap((a) =>
        [-half, 0, half].map((y) => (
          <Vector
            key={`${a} ${y}`}
            at={tail(a, y)}
            v={[n[0] * long(a), 0, n[2] * long(a)]}
            color="#3ddc84"
            th={0.015}
          />
        )),
      )}
      <Path points={[on(0, -half), on(v.L, -half), on(v.L, half), on(0, half), on(0, -half)]} width={2} />
      <Pt p={on(cg, 0)} r={0.11} color="#ffb347" />
      <Pt p={on(cp, 0)} r={0.11} color="#ff5560" />
      <Vector at={on(cp, 0)} v={[n[0] * 1.4, 0, n[2] * 1.4]} color="#ff5560" th={0.05} />
      <Label position={[-2, -1.6, TOP + 0.25]}>free surface</Label>
      <Label position={on(v.L, half + 0.4)}>gate</Label>
      <Label position={[on(cp, 0)[0] + n[0] * 1.7, 0, on(cp, 0)[2] + n[2] * 1.7]}>F</Label>
    </LabSplit>
  )
}
