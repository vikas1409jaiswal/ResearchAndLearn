import { useMemo } from 'react'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Box, Label, Path, Pt } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { boxStability, heeled } from '../lib/statics.ts'
import { Vector } from './Vector.tsx'

export default function L03Buoyancy() {
  const [v, set] = useVals({ s: 0.5, b: 2, h: 1, phi: 15 })
  const st = boxStability(v.b, v.h, v.s)
  const cur = heeled(v.b, v.h, v.s, v.phi)
  const curve = useMemo(() => {
    const x = lin(0, 90, 45)
    return { x, y: x.map((a) => heeled(v.b, v.h, v.s, a).GZ) }
  }, [v.b, v.h, v.s])
  // Picture: the section of the hull in x–z, drawn out along y
  const sin = Math.sin((v.phi * Math.PI) / 180),
    cos = Math.cos((v.phi * Math.PI) / 180)
  const at = (p: readonly [number, number], y: number): Vec3 => [p[0], y, p[1]]
  const L = 1.4
  const skin = [...cur.hull, cur.hull[0]].map((p) => [at(p, -L), at(p, L)])
  // Where the vertical through B crosses the centre line of the hull
  const M: [number, number] = sin > 1e-6 ? [cur.B[0], (-cur.B[0] * cos) / sin] : [0, st.GM]
  const Z = st.GM > 0 ? 'stable' : 'unstable'

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const box = plotBox(g, { x: 56, y: 30, w: W - 76, h: H - 80 }, [{ ...curve, color: C.orange }], {
      xlabel: 'heel angle φ (°)',
      ylabel: 'righting arm GZ (m)',
      xr: [0, 90],
    })
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(box.X(0), box.Y(0))
    g.lineTo(box.X(90), box.Y(0))
    g.stroke()
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(box.X(v.phi), box.Y(cur.GZ), 5, 0, 7)
    g.fill()
  }

  return (
    <LabSplit
      title="A rolling hull and its metacentre"
      sub="G centre of gravity · B centre of buoyancy · M metacentre"
      cam={{ dist: 8, az: -88, el: 8, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\overline{GM}=\\dfrac{b^2}{12\\,sh}-\\dfrac{h(1-s)}{2}=${fmt(st.GM, 3)}\\ \\text{m}\\ \\Rightarrow\\ \\text{${Z} upright}\\qquad GZ(\\varphi)=${fmt(cur.GZ, 3)}\\ \\text{m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="s"
            label="s"
            name="density ratio"
            def="Density of the hull, taken uniform, divided by the density of water."
            min={0.1}
            max={0.95}
            step={0.01}
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="beam"
            def="Width of the box across the roll axis."
            min={0.5}
            max={4}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="height"
            def="Height of the box."
            min={0.3}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="phi"
            label="\varphi"
            name="heel angle"
            def="Angle by which the box is rolled. GZ is the horizontal distance between the lines of weight and buoyancy."
            min={0}
            max={90}
            step={1}
            unit="°"
          />
          <Note>
            Weight acts down through G and buoyancy up through B. If M, where the buoyancy line meets the
            centre line of the hull, is above G, the couple turns the box back.
          </Note>
        </>
      }
    >
      <Box size={[6, 4, 0.02]} position={[0, 0, cur.wl]} color="#4da3ff" opacity={0.3} />
      <GridSurface rows={skin} color={() => '#e8c36a'} opacity={0.35} />
      <Path points={[...cur.hull, cur.hull[0]].map((p) => at(p, -L))} width={2} />
      <Path points={[...cur.hull, cur.hull[0]].map((p) => at(p, L))} width={2} />
      <Path
        points={[
          [(sin * v.h) / 2, -L, (-cos * v.h) / 2],
          [-sin * v.h, -L, cos * v.h],
        ]}
        color="#8fa3c7"
        dashed
      />
      <Pt p={[0, -L, 0]} r={0.07} color="#ff5560" />
      <Pt p={at(cur.B, -L)} r={0.07} color="#3ddc84" />
      <Pt p={at(M, -L)} r={0.07} color="#c58bff" />
      <Vector at={[0, -L, 0]} v={[0, 0, -0.8]} color="#ff5560" />
      <Vector at={at(cur.B, -L)} v={[0, 0, 0.8]} color="#3ddc84" />
      <Label position={[-0.18, -L, 0.12]}>G</Label>
      <Label position={[cur.B[0] + 0.18, -L, cur.B[1] - 0.12]}>B</Label>
      <Label position={[M[0] + 0.18, -L, M[1]]}>M</Label>
      <Label position={[2.6, 0, cur.wl + 0.2]}>water</Label>
    </LabSplit>
  )
}
