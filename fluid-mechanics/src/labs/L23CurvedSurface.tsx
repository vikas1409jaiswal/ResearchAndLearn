import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, arrow, text } from '@shared/draw'
import { Box, Label, Path, Pt } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { quarterGate } from '../lib/statics.ts'
import { Vector } from './Vector.tsx'

const S = 0.55 // picture units for one metre

export default function L23CurvedSurface() {
  const [v, set] = useVals({ R: 2, H: 1, w: 3 })
  const r = quarterGate(v.R, v.H, v.w)
  const half = (v.w * S) / 2
  const cos = (a: number) => Math.cos((a * Math.PI) / 180),
    sin = (a: number) => Math.sin((a * Math.PI) / 180)
  // The arc runs from angle 0 (level with O) down to −90° (under O)
  const on = (a: number, y: number, rad = v.R): Vec3 => [rad * cos(a) * S, y, rad * sin(a) * S]
  const angles = lin(-90, 0, 18)
  const gateRows = angles.map((a) => [on(a, -half), on(a, half)])
  const dir: Vec3 = [cos(-r.below), 0, sin(-r.below)]
  const hit = on(-r.below, 0)

  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    // The three forces as a triangle
    const s = Math.min((W - 90) / r.Fh, (Hh - 120) / r.Fv)
    const x0 = 40,
      y0 = 56
    arrow(g, x0, y0, x0 + r.Fh * s, y0, C.red, 3, 10)
    arrow(g, x0 + r.Fh * s, y0, x0 + r.Fh * s, y0 + r.Fv * s, C.green, 3, 10)
    arrow(g, x0, y0, x0 + r.Fh * s, y0 + r.Fv * s, C.orange, 3, 10)
    text(g, `F_H = ${fmt(r.Fh / 1000, 1)} kN`, x0, y0 - 12, C.red, 12)
    text(g, `F_V = ${fmt(r.Fv / 1000, 1)} kN`, x0, Hh - 40, C.green, 12)
    text(g, `F = ${fmt(r.F / 1000, 1)} kN at ${fmt(r.below, 1)}° below horizontal`, x0, Hh - 20, C.orange, 12)
  }

  return (
    <LabSplit
      title="Force on a radial (quarter-circle) gate"
      sub="water on the concave side; every pressure force points away from the axis through O"
      cam={{ dist: 6, az: -75, el: 12, target: [0.4, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`F_H=\\rho g w\\left(HR+\\tfrac{R^2}{2}\\right)=${fmt(r.Fh / 1000, 1)}\\ \\text{kN}\\quad F_V=\\rho g w\\left(RH+\\tfrac{\\pi R^2}{4}\\right)=${fmt(r.Fv / 1000, 1)}\\ \\text{kN}\\quad F=${fmt(r.F / 1000, 1)}\\ \\text{kN}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="R"
            label="R"
            name="radius"
            def="Radius of the quarter-circular gate."
            min={0.5}
            max={4}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="H"
            label="H"
            name="head above centre"
            def="Height of the free surface above the centre O of the arc."
            min={0}
            max={4}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label="w"
            name="width"
            def="Width of the gate along its axis."
            min={1}
            max={6}
            step={0.5}
            unit=" m"
          />
          <Note>
            The horizontal part is the force on the flat projection of the gate. The vertical part is the
            weight of the water above the gate. The resultant passes through the axis, so it cannot turn the
            gate about a pivot there.
          </Note>
        </>
      }
    >
      <GridSurface rows={gateRows} color={() => '#e8c36a'} />
      <Box
        size={[v.R * S, half * 2, 0.02]}
        position={[(v.R * S) / 2, 0, v.H * S]}
        color="#4da3ff"
        opacity={0.3}
      />
      <Path
        points={[
          [0, -half - 0.3, 0],
          [0, half + 0.3, 0],
        ]}
        width={3}
      />
      {lin(-80, -10, 5).flatMap((a) =>
        [-half * 0.7, half * 0.7].map((y) => {
          const len = 0.15 + ((v.H - v.R * sin(a)) / (v.H + v.R)) * 0.55
          return (
            <Vector
              key={`${a} ${y}`}
              at={on(a, y, v.R - len / S)}
              v={[len * cos(a), 0, len * sin(a)]}
              color="#ffb347"
              th={0.015}
            />
          )
        }),
      )}
      <Path points={[[0, 0, 0], hit]} color="#ff5560" dashed />
      <Vector at={hit} v={[dir[0] * 1.2, 0, dir[2] * 1.2]} color="#ff5560" th={0.05} />
      <Pt p={[0, 0, 0]} r={0.09} />
      <Label position={[-0.3, 0, 0]}>O</Label>
      <Label position={[(v.R * S) / 2, 0, v.H * S + 0.3]}>free surface</Label>
      <Label position={[hit[0] + dir[0] * 1.5, 0, hit[2] + dir[2] * 1.5]}>F</Label>
    </LabSplit>
  )
}
