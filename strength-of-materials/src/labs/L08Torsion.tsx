import { useMemo } from 'react'
import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Box, Label, Path } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { useDispose } from '@shared/three/useDispose'
import { fmt, lin, useVals } from '@shared/vals'
import { shaft } from '../lib/members.ts'

const G = 80e3 // MPa
const S = 2.4 // scene units per metre of length

export default function L08Torsion() {
  const [v, set] = useVals({ T: 2, D: 60, k: 0, L: 1.5, times: 10 })
  const d = v.k * v.D
  const s = shaft({ T: v.T * 1e6, D: v.D, d, L: v.L * 1000, G })
  const solid = shaft({ T: v.T * 1e6, D: v.D, d: 0, L: v.L * 1000, G })
  const R = v.D / 120,
    half = (v.L * S) / 2
  const degrees = (s.twist * 180) / Math.PI
  /** The point of the surface at angle a and fraction f of the length, after the magnified twist */
  const at = (a: number, f: number, r = R * 1.01): Vec3 => {
    const turned = a + s.twist * v.times * f
    return [-half + 2 * half * f, r * Math.cos(turned), r * Math.sin(turned)]
  }
  // About 0.2 rad of the drawn twist to each straight piece of a helix
  const pieces = Math.max(40, Math.ceil((s.twist * v.times) / 0.2))
  const geometry = useMemo(() => {
    const g = new THREE.CylinderGeometry(R, R, 2 * half, 48, 1)
    g.rotateZ(-Math.PI / 2)
    return g
  }, [R, half])
  useDispose(geometry)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const rs = lin(d / 2, v.D / 2, 40)
    plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: H - 80 },
      [{ x: rs, y: rs.map(s.tauAt), color: C.orange, label: 'τ = T r / J' }],
      {
        xlabel: 'radius r (mm)',
        ylabel: 'shear stress (MPa)',
        xr: [0, v.D / 2],
        yr: [0, Math.max(s.tauMax * 1.2, 20)],
      },
    )
  }
  return (
    <LabSplit
      title="Torsion of a round shaft"
      sub="straight lines on the surface become helices; circles stay circles"
      cam={{ dist: 7, az: -70, el: 18, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<div className="legend">twist drawn ×{v.times}</div>}
      readout={`\\tau_{max}=${fmt(s.tauMax, 1)}\\ \\text{MPa}\\quad J=${fmt(s.J / 1e6, 3)}\\times10^{6}\\ \\text{mm}^4\\quad \\varphi=${fmt(degrees, 2)}^\\circ\\quad \\tau_{hollow}/\\tau_{solid}=${fmt(solid.J / s.J, 2)}\\quad \\text{area}\\ ${fmt((1 - v.k * v.k) * 100, 0)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="T"
            label="T"
            name="torque"
            def="Twisting moment at the free end."
            min={0}
            max={6}
            step={0.1}
            unit=" kN·m"
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label="D"
            name="outer diameter"
            def="Outside diameter of the shaft."
            min={30}
            max={120}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label="d/D"
            name="bore ratio"
            def="Inside over outside diameter; 0 is a solid shaft."
            min={0}
            max={0.9}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="length"
            def="Length over which the twist adds up."
            min={0.3}
            max={2}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="times"
            label="m"
            name="magnification"
            def="The twist is drawn this many times larger than it is."
            min={1}
            max={30}
            step={1}
          />
          <Note>
            Steel, G = 80 GPa. Each cross-section turns as a rigid disc, so the shear strain grows in
            proportion to the radius. The bore is drawn on the end face.
          </Note>
        </>
      }
    >
      <mesh geometry={geometry}>
        <meshLambertMaterial color="#8fa3c7" />
      </mesh>
      {lin(0, 2 * Math.PI, 12)
        .slice(0, 12)
        .map((a) => (
          <Path
            key={a}
            points={lin(0, 1, pieces).map((f) => at(a, f))}
            color={a === 0 ? '#ff5560' : '#10203f'}
            width={a === 0 ? 3 : 1.5}
          />
        ))}
      {lin(0, 1, 6).map((f) => (
        <Path key={f} points={lin(0, 2 * Math.PI, 48).map((a) => at(a, f))} color="#10203f" />
      ))}
      <Path
        points={lin(0, 2 * Math.PI, 48).map((a): Vec3 => [
          half + 0.01,
          (R * v.k + 0.001) * Math.cos(a),
          (R * v.k + 0.001) * Math.sin(a),
        ])}
        color="#ffb347"
        width={3}
      />
      <Box size={[0.3, 2.4, 2.4]} color="#5b8cff" position={[-half - 0.15, 0, 0]} />
      <Label position={[-half, 0, 1.5]}>fixed end</Label>
      <Label position={[half, 0, R + 0.4]}>torque T</Label>
    </LabSplit>
  )
}
