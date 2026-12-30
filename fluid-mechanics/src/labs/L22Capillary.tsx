import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label, Path, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { capillaryRise, laplace, meniscus } from '../lib/statics.ts'

const FL: Record<string, { s: number; th: number; rho: number; name: string; color: string }> = {
  water: { s: 0.073, th: 0, rho: 1000, name: 'water', color: '#4da3ff' },
  alc: { s: 0.022, th: 0, rho: 800, name: 'ethanol', color: '#7fe0ff' },
  hg: { s: 0.48, th: 140, rho: 13600, name: 'mercury', color: '#c9ced8' },
}

export default function L22Capillary() {
  const [v, set] = useVals({ d: 2, f: 'water', R: 1 })
  const f = FL[v.f]
  const hOf = (dmm: number) => capillaryRise(f.s, f.th, f.rho, dmm / 1000)
  const h = hOf(v.d)
  // The picture: 20 mm of rise is one unit, and the column stays inside the tube
  const top = Math.max(-1, Math.min(2.2, (h * 1000) / 20))
  const radius = 0.2 + v.d * 0.07
  const rows: Vec3[][] = lin(0, 1, 8).map((s) =>
    lin(0, 2 * Math.PI, 32).map((a): Vec3 => {
      const z = top + meniscus(s * radius, radius, f.th) * 0.8
      return [s * radius * Math.cos(a), s * radius * Math.sin(a), z]
    }),
  )
  const ring = (z: number) => arcPoints(radius, 0, 2 * Math.PI).map(([x, y]): Vec3 => [x, y, z])
  const ds = lin(0.2, 10, 80)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const box = plotBox(
      g,
      { x: 52, y: 40, w: W - 72, h: H - 90 },
      [
        { x: ds, y: ds.map((d) => Math.abs(hOf(d)) * 1000), color: C.blue, label: '|h| [mm]' },
        { x: [v.d], y: [Math.abs(h) * 1000], color: C.orange, label: 'your tube' },
      ],
      { xlabel: 'tube diameter d [mm]', ylabel: '|h| [mm]', logy: true, logx: true, xr: [0.2, 10] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(box.X(v.d), box.Y(Math.abs(h) * 1000), 5, 0, 7)
    g.fill()
    text(g, `${h > 0 ? 'rise' : 'depression'} ${fmt(Math.abs(h) * 1000, 1)} mm`, 60, 24, C.orange, 13)
  }

  return (
    <LabSplit
      title="Capillary rise and the meniscus"
      sub="a glass tube standing in a dish of liquid"
      cam={{ dist: 8, az: -60, el: 18, target: [0, 0, 0.5] }}
      grid={false}
      draw={draw}
      readout={`h=\\frac{4\\sigma\\cos\\theta}{\\rho g d}=${fmt(h * 1000, 1)}\\ \\text{mm}\\qquad \\Delta p_{drop}=\\frac{2\\sigma}{R}=${fmt(laplace(f.s, v.R / 1000, v.R / 1000), 0)}\\ \\text{Pa}\\quad \\Delta p_{bubble}=\\frac{4\\sigma}{R}=${fmt(2 * laplace(f.s, v.R / 1000, v.R / 1000), 0)}\\ \\text{Pa}`}
      controls={
        <>
          <Choice
            label="Liquid"
            value={v.f}
            options={Object.entries(FL).map(([k, x]) => [k, x.name])}
            onChange={(x) => set('f', x)}
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="d"
            name="tube diameter"
            def="Inside diameter of the glass tube. The capillary rise is proportional to 1/d."
            min={0.2}
            max={10}
            step={0.1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label="R"
            name="drop radius"
            def="Radius of a droplet or of a soap bubble, for the excess pressure inside it."
            min={0.05}
            max={5}
            step={0.05}
            unit=" mm"
          />
          <Note>
            Water wets glass and climbs; mercury (θ ≈ 140°) is pushed down. In the picture the tube is drawn
            much wider than it is, and very large rises are cut off at the top of the tube.
          </Note>
        </>
      }
    >
      {/* The dish: its free surface is at z = 0 */}
      <Box size={[3.6, 3.6, 0.06]} position={[0, 0, -1.3]} color="#8fa3c7" />
      <Box size={[3.6, 3.6, 1.26]} position={[0, 0, -0.66]} color={f.color} opacity={0.14} />
      <GridSurface rows={rows} color={() => f.color} />
      {[-1.2, -0.4, 0.4, 1.2, 2, 2.6].map((z) => (
        <Path key={z} points={ring(z)} color="#8fa3c7" />
      ))}
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2
        return (
          <Path
            key={k}
            points={[
              [radius * Math.cos(a), radius * Math.sin(a), -1.2],
              [radius * Math.cos(a), radius * Math.sin(a), 2.6],
            ]}
            color="#8fa3c7"
          />
        )
      })}
      <Path
        points={[
          [radius + 0.25, 0, 0],
          [radius + 0.25, 0, top],
        ]}
        color="#ffb347"
        width={3}
      />
      <Label position={[radius + 0.6, 0, top / 2]}>h</Label>
      <Label position={[0, 0, 2.9]}>glass tube</Label>
      <Label position={[-1.6, -1.6, 0.15]}>free surface</Label>
    </LabSplit>
  )
}
