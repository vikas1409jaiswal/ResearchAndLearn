import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Arrow, Box, Label, Path } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { plasticRect } from '../lib/failure.ts'

export default function L17Plastic() {
  const [v, set] = useVals({ load: 0.85, b: 60, h: 120, L: 2, sy: 250 })
  const p = plasticRect(v.b, v.h, v.sy)
  const Pp = (4 * p.Mp) / (v.L * 1000) // N
  const P = v.load * Pp
  const M = v.load * p.Mp // at mid span, N·mm
  const c = p.core(M)
  const atMid = (x: number) => M * (1 - Math.abs(2 * x - 1)) // x is the fraction of the span
  const half = 2.2,
    depth = v.h / 150,
    width = v.b / 150
  // Outline of the elastic core along the span: scene x along the beam, z up
  const xs = lin(0, 1, 120)
  const boundary = (side: 1 | -1): Vec3[] =>
    xs.map((s) => [(2 * s - 1) * half, -width / 2 - 0.005, side * (p.core(atMid(s)) / v.h) * depth])
  const yielded = xs.slice(1).flatMap((s, i) => {
    const mid = (s + xs[i]) / 2
    const core = (p.core(atMid(mid)) / v.h) * depth
    const thick = depth / 2 - core
    if (thick < 0.004) return []
    return [1, -1].map((side) => ({
      key: `${i}:${side}`,
      x: (2 * mid - 1) * half,
      z: side * (core + thick / 2),
      thick,
    }))
  })
  const zone = c < v.h / 2 ? (1 - p.My / M) * v.L : 0

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ys = lin(-v.h / 2, v.h / 2, 200)
    plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: H - 80 },
      [{ x: ys.map((y) => p.stress(M, y)), y: ys, color: C.orange, label: 'stress at mid span' }],
      {
        xlabel: 'bending stress (MPa)',
        ylabel: 'height y (mm)',
        xr: [-1.1 * v.sy, 1.1 * v.sy],
        yr: [-v.h / 2, v.h / 2],
      },
    )
  }
  return (
    <LabSplit
      title="Plastic bending — the yielded zone spreads"
      sub="simply supported beam with a central load; red material has yielded"
      cam={{ dist: 7.5, az: -90, el: 10, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`P=${fmt(P / 1000, 1)}\\ \\text{kN}\\quad M=${fmt(M / 1e6, 1)},\\ M_y=${fmt(p.My / 1e6, 1)},\\ M_p=${fmt(p.Mp / 1e6, 1)}\\ \\text{kN·m}\\quad \\text{core }\\pm${fmt(c, 0)}\\ \\text{mm}\\quad \\text{yield over }${fmt(Math.max(zone, 0), 2)}\\ \\text{m}\\quad \\text{${v.load >= 1 ? 'plastic hinge: collapse' : M > p.My ? 'partly plastic' : 'elastic'}}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="load"
            label="P/P_p"
            name="load fraction"
            def="Load over the collapse load 4Mp/L. Yield starts at two thirds."
            min={0}
            max={1}
            step={0.01}
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="width"
            def="Width of the rectangle."
            min={30}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="depth"
            def="Depth of the rectangle."
            min={60}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="span"
            def="Distance between the supports."
            min={1}
            max={6}
            step={0.5}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_y"
            name="yield strength"
            def="The material yields at this stress and then does not harden."
            min={150}
            max={450}
            step={10}
            unit=" MPa"
          />
          <Note>
            The material is taken as elastic then perfectly plastic. At P/P_p = 1 the two yielded wedges meet
            at mid span: the section turns freely there, as a hinge that still carries Mp.
          </Note>
        </>
      }
    >
      <Box size={[2 * half, width, depth]} color="#8fa3c7" opacity={0.3} />
      {yielded.map((s) => (
        <mesh key={s.key} position={[s.x, 0, s.z]}>
          <boxGeometry args={[(2 * half) / 120, width + 0.002, s.thick]} />
          <meshLambertMaterial color="#ff5560" />
        </mesh>
      ))}
      <Path points={boundary(1)} color="#f0b429" />
      <Path points={boundary(-1)} color="#f0b429" />
      {[-half, half].map((x) => (
        <mesh key={x} position={[x, 0, -depth / 2 - 0.16]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 0.3, 4]} />
          <meshLambertMaterial color="#5b8cff" />
        </mesh>
      ))}
      <group position={[0, 0, depth / 2 + 0.8]}>
        <Arrow dir={[0, 0, -1]} len={0.8} color="#ffb347" th={0.035} head={0.2} />
        <Label position={[0, 0, 0.2]}>{`P = ${fmt(P / 1000, 1)} kN`}</Label>
      </group>
      <Label position={[half * 0.7, 0, depth / 2 + 0.25]}>elastic</Label>
      {zone > 0 && <Label position={[0, 0, -depth / 2 - 0.35]}>yielded zone</Label>}
    </LabSplit>
  )
}
