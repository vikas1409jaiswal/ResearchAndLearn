import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label, Path } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { Particles } from '@shared/three/parts/Particles'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { jump } from '../lib/flow.ts'

export default function L13OpenChannel() {
  const [v, set] = useVals({ q: 2, y1: 0.3 })
  const r = jump(v.q, v.y1)
  const clock = useClock(6)
  const top = Math.max(r.y2, v.y1, r.yc) * 1.3
  const s = 2.4 / top // picture units for one metre of depth
  const X = (x: number) => x * 6 - 3 // x from 0 to 1 along the flume
  const depth = (x: number) =>
    !r.supercritical || x < 0.42
      ? v.y1
      : x > 0.62
        ? r.y2
        : v.y1 + (r.y2 - v.y1) * (0.5 - 0.5 * Math.cos(((x - 0.42) / 0.2) * Math.PI))
  const xs = lin(0, 1, 90)
  // The roller of the jump is drawn as a ripple that moves
  const wave = (x: number) =>
    r.supercritical && x > 0.42 && x < 0.64
      ? 0.07 * Math.sin(x * 160 - clock.t * 2 * Math.PI) * Math.min(1, r.froude - 1)
      : 0
  const surface: Vec3[][] = [-1, 0, 1].map((y) => xs.map((x): Vec3 => [X(x), y, depth(x) * s + wave(x)]))
  // Markers move at the local mean speed q / depth
  const times = xs.reduce<number[]>(
    (t, x, i) => (i ? [...t, t[i - 1] + (depth(x) / v.q) * (1 / 90)] : [0]),
    [],
  )
  const total = times[times.length - 1]
  const dots: Vec3[] = []
  for (let k = 0; k < 24; k++) {
    const time = ((k / 24 + clock.t / 6) % 1) * total
    const x =
      xs[
        Math.max(
          0,
          times.findIndex((t) => t >= time),
        )
      ]
    for (const y of [-0.5, 0.5]) dots.push([X(x), y, depth(x) * s * 0.5])
  }
  const ys = lin(0.05, top, 120)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const E = ys.map(r.energy)
    const box = plotBox(
      g,
      { x: 52, y: 40, w: W - 72, h: H - 90 },
      [
        { x: E, y: ys, color: C.blue },
        { x: ys, y: ys, color: C.grid, dash: [4, 4] },
      ],
      { xlabel: 'specific energy E [m]', ylabel: 'depth y [m]', yr: [0, top], xr: [0, top * 2] },
    )
    for (const [y, color, name] of [
      [v.y1, C.green, '1'],
      ...(r.supercritical ? ([[r.y2, C.red, '2']] as const) : []),
    ] as const) {
      g.fillStyle = color
      g.beginPath()
      g.arc(box.X(Math.min(r.energy(y), top * 2)), box.Y(y), 6, 0, 7)
      g.fill()
      text(g, name, box.X(Math.min(r.energy(y), top * 2)) + 8, box.Y(y), color, 13)
    }
    text(
      g,
      r.supercritical ? `supercritical: a jump loses ${fmt(r.loss, 3)} m of head` : 'subcritical: no jump',
      52,
      22,
      r.supercritical ? C.red : C.green,
      13,
    )
  }

  return (
    <LabSplit
      title="A hydraulic jump in a flume"
      sub="shallow fast flow jumps to deep slow flow; the yellow line is the critical depth"
      cam={{ dist: 9, az: -80, el: 16, target: [0, 0, 1] }}
      grid={false}
      draw={draw}
      readout={`y_c=\\left(q^2/g\\right)^{1/3}=${fmt(r.yc)}\\ \\text{m}\\quad Fr_1=${fmt(r.froude)}${r.supercritical ? `\\quad y_2=\\tfrac{y_1}{2}\\left(\\sqrt{1+8Fr_1^2}-1\\right)=${fmt(r.y2)}\\ \\text{m}\\quad \\Delta E=\\dfrac{(y_2-y_1)^3}{4y_1y_2}=${fmt(r.loss, 3)}\\ \\text{m}` : ''}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="q"
            label="q"
            name="discharge per unit width"
            def="Flow rate for each metre of width: velocity times depth."
            min={0.2}
            max={6}
            step={0.1}
            unit=" m²/s"
          />
          <Sl
            v={v}
            set={set}
            k="y1"
            label="y_1"
            name="upstream depth"
            def="Depth of the incoming stream. Below the critical depth the flow is supercritical."
            min={0.05}
            max={2.5}
            step={0.01}
            unit=" m"
          />
          <Note>
            Depths are stretched compared with lengths. Momentum is kept through the jump and energy is not;
            that is why the second depth comes from the momentum equation.
          </Note>
        </>
      }
    >
      <Box size={[6, 2, 0.08]} position={[0, 0, -0.04]} color="#8fa3c7" />
      <GridSurface rows={surface} color={(_, i) => (wave(xs[i]) ? '#bfe8ff' : '#3f8fe0')} opacity={0.75} />
      <Particles points={dots} r={0.04} color="#ffffff" />
      <Path
        points={[
          [-3, -1.02, r.yc * s],
          [3, -1.02, r.yc * s],
        ]}
        color="#ffd166"
        width={3}
      />
      <Label position={[-2.4, 0, depth(0) * s + 0.35]}>{`1: ${fmt(v.y1)} m`}</Label>
      <Label position={[2.4, 0, depth(1) * s + 0.35]}>{`2: ${fmt(r.y2)} m`}</Label>
      <Label position={[3, -1, r.yc * s + 0.2]}>critical depth</Label>
    </LabSplit>
  )
}
