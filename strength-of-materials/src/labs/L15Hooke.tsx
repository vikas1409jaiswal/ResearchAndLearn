import { Edges } from '@react-three/drei'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Axes, Box } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { bulkModulus, hooke, shearModulus } from '../lib/stress.ts'
import { FaceArrow } from './FaceArrow.tsx'

const tidy = (x: number) => (Math.abs(x) < 1e-9 ? 0 : x)

export default function L15Hooke() {
  const [v, set] = useVals({ sx: 100, sy: 0, sz: 0, E: 200, nu: 0.3 })
  const h = hooke(v.sx, v.sy, v.sz, v.E * 1000, v.nu)
  const most = Math.max(Math.abs(h.ex), Math.abs(h.ey), Math.abs(h.ez))
  // A round magnification that keeps the largest change of an edge at or below 30 %
  const times = most > 0 ? Math.max(1, Math.floor(0.3 / most / 50) * 50) : 1
  const size: Vec3 = [1.5 * (1 + times * h.ex), 1.5 * (1 + times * h.ey), 1.5 * (1 + times * h.ez)]
  const big = Math.max(Math.abs(v.sx), Math.abs(v.sy), Math.abs(v.sz), 1)
  const faces: { axis: Vec3; value: number; half: number; color: string; name: string }[] = [
    { axis: [1, 0, 0], value: v.sx, half: size[0] / 2, color: '#ff5560', name: 'σx' },
    { axis: [0, 1, 0], value: v.sy, half: size[1] / 2, color: '#3ddc84', name: 'σy' },
    { axis: [0, 0, 1], value: v.sz, half: size[2] / 2, color: '#ffb347', name: 'σz' },
  ]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const nus = lin(-0.9, 0.48, 200)
    const { X, Y } = plotBox(
      g,
      { x: 50, y: 24, w: W - 72, h: H - 80 },
      [
        { x: nus, y: nus.map((n) => shearModulus(1, n)), color: C.blue, label: 'G / E' },
        { x: nus, y: nus.map((n) => bulkModulus(1, n)), color: C.orange, label: 'K / E' },
      ],
      { xlabel: "Poisson's ratio ν", xr: [-1, 0.5], yr: [0, 5] },
    )
    for (const [y, color] of [
      [shearModulus(1, v.nu), C.blue],
      [bulkModulus(1, v.nu), C.orange],
    ] as const) {
      g.fillStyle = color
      g.beginPath()
      g.arc(X(v.nu), Y(Math.min(y, 5)), 5, 0, 2 * Math.PI)
      g.fill()
    }
  }
  return (
    <LabSplit
      title="Generalised Hooke's law — a cube under three stresses"
      sub="the faint frame is the cube before loading"
      cam={{ dist: 7, az: -55, el: 22, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<div className="legend">strains drawn ×{times}</div>}
      readout={`\\varepsilon_x=${fmt(tidy(h.ex * 1e6), 0)},\\ \\varepsilon_y=${fmt(tidy(h.ey * 1e6), 0)},\\ \\varepsilon_z=${fmt(tidy(h.ez * 1e6), 0)}\\ (\\times10^{-6})\\quad e=${fmt(tidy(h.volume * 1e6), 0)}\\times10^{-6}\\quad G=${fmt(shearModulus(v.E, v.nu), 1)},\\ K=${fmt(bulkModulus(v.E, v.nu), 1)}\\ \\text{GPa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="sx"
            label="\sigma_x"
            name="normal stress x"
            def="Uniform stress on the two faces across x."
            min={-200}
            max={200}
            step={10}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_y"
            name="normal stress y"
            def="Uniform stress on the two faces across y."
            min={-200}
            max={200}
            step={10}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sz"
            label="\sigma_z"
            name="normal stress z"
            def="Uniform stress on the two faces across z."
            min={-200}
            max={200}
            step={10}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="nu"
            label="\nu"
            name="Poisson's ratio"
            def="Sideways contraction over axial stretch in a simple pull."
            min={-0.9}
            max={0.48}
            step={0.02}
          />
          <Sl
            v={v}
            set={set}
            k="E"
            label="E"
            name="Young's modulus"
            def="Stress over strain in a simple pull."
            min={2}
            max={210}
            step={2}
            unit=" GPa"
          />
          <Note>
            Set only σx: the other two edges shrink when ν is positive and grow when it is negative. Set the
            three stresses equal: the cube keeps its shape and only changes size, by an amount fixed by K.
          </Note>
        </>
      }
    >
      <Box size={size} color="#5b8cff" opacity={0.45} />
      <mesh>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        <Edges color="#8fa3c7" />
      </mesh>
      {faces.map((f) =>
        [1, -1].map((s) => (
          <FaceArrow
            key={f.name + s}
            at={f.axis.map((a) => a * s * f.half) as Vec3}
            along={f.axis.map((a) => a * s) as Vec3}
            value={f.value}
            len={(0.9 * Math.abs(f.value)) / big}
            color={f.color}
            normal
            label={s > 0 ? f.name : undefined}
          />
        )),
      )}
      <group position={[-1.7, -1.7, -1.2]}>
        <Axes len={0.6} />
      </group>
    </LabSplit>
  )
}
