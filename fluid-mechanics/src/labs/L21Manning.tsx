import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { C, plotBox, text } from '@shared/draw'
import { Label, Path } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { channel } from '../lib/flow.ts'
import { Vector } from './Vector.tsx'

export default function L21Manning() {
  const [v, set] = useVals({ b: 3, m: 1.5, S: 0.001, n: 0.025, Q: 10 })
  const ch = channel(v.b, v.m)
  const yn = ch.normalDepth(v.Q, v.S, v.n),
    yc = ch.criticalDepth(v.Q),
    Fr = ch.froude(yn, v.Q),
    V = v.Q / ch.A(yn)
  const top = Math.max(yn * 1.4, 2)
  // The section is scaled to fit a picture 5 wide
  const s = 5 / Math.max(v.b + 2 * v.m * top, top * 1.5)
  const corners = (y: number, x: number): Vec3[] => [
    [x, -(v.b / 2 + v.m * y) * s, y * s],
    [x, -(v.b / 2) * s, 0],
    [x, (v.b / 2) * s, 0],
    [x, (v.b / 2 + v.m * y) * s, y * s],
  ]
  const along = [-3, 3]
  const bed = along.map((x) => corners(top, x))
  const water: Vec3[][] = [-(v.b / 2 + v.m * yn), v.b / 2 + v.m * yn].map((y) =>
    along.map((x): Vec3 => [x, y * s, yn * s]),
  )
  const ys = lin(0.02, Math.max(5, yn * 1.3), 80)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 52, y: 40, w: W - 72, h: H - 90 },
      [
        { x: ys.map((y) => ch.flow(y, v.S, v.n)), y: ys, color: C.blue, label: 'Manning Q(y)' },
        { x: [v.Q, v.Q], y: [0, ys[ys.length - 1]], color: C.orange, dash: [4, 4], label: 'given Q' },
      ],
      { xlabel: 'Q [m³/s]', ylabel: 'depth y [m]', xr: [0, v.Q * 3], yr: [0, ys[ys.length - 1]] },
    )
    text(
      g,
      Fr < 1 ? `Fr = ${fmt(Fr)}: subcritical (mild slope)` : `Fr = ${fmt(Fr)}: supercritical (steep slope)`,
      52,
      22,
      Fr < 1 ? C.green : C.red,
      13,
    )
  }

  return (
    <LabSplit
      title="Uniform flow in a channel of variable section"
      sub="trapezoidal channel; the yellow lines mark the critical depth"
      cam={{ dist: 10, az: -35, el: 24, target: [0, 0, 0.5] }}
      grid={false}
      draw={draw}
      readout={`y_n=${fmt(yn)}\\ \\text{m}\\quad y_c=${fmt(yc)}\\ \\text{m}\\quad V=${fmt(V)}\\ \\text{m/s}\\quad R=${fmt(ch.A(yn) / ch.P(yn))}\\ \\text{m}\\quad Fr=${fmt(Fr)}${yn > 20 ? '\\quad\\text{no practical depth: the channel is far too small for this flow}' : ''}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Q"
            label="Q"
            name="discharge"
            def="Flow rate in the channel."
            min={1}
            max={40}
            step={0.5}
            unit=" m³/s"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="bed width"
            def="Width of the flat bed."
            min={0.5}
            max={10}
            step={0.25}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="m"
            label="m"
            name="side slope"
            def="Horizontal run of a bank for each unit of rise. Zero gives a rectangle."
            min={0}
            max={3}
            step={0.25}
          />
          <Sl
            v={v}
            set={set}
            k="S"
            label="S_0"
            name="bed slope"
            def="Fall of the bed per metre of channel."
            min={0.0001}
            max={0.02}
            step={0.0001}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="n"
            name="Manning roughness"
            def="0.012 for smooth concrete, 0.025 for an earth channel, 0.05 with weeds."
            min={0.01}
            max={0.06}
            step={0.001}
          />
          <Note>
            The normal depth is where friction balances the pull of gravity down the slope. A change from a
            steep to a mild slope forces a hydraulic jump (<LessonLink id="13" />
            ).
          </Note>
        </>
      }
    >
      <GridSurface rows={bed} color={() => '#8fa3c7'} opacity={0.55} />
      <GridSurface rows={water} color={() => '#3f8fe0'} opacity={0.8} />
      {along.map((x) => (
        <Path key={x} points={corners(top, x)} width={3} />
      ))}
      {[-1, 1].map((side) => (
        <Path
          key={side}
          points={along.map((x): Vec3 => [x, side * (v.b / 2 + v.m * yc) * s, yc * s])}
          color="#ffd166"
          width={3}
        />
      ))}
      <Vector at={[-1, 0, yn * s + 0.15]} v={[2, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[0, 0, yn * s + 0.5]}>{`flow, depth ${fmt(yn)} m`}</Label>
      <Label position={[3.2, 0, -0.3]}>downstream</Label>
    </LabSplit>
  )
}
