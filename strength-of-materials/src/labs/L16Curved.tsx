import { useMemo } from 'react'
import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Arrow, Label, Path, Pt, Seg } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { useDispose } from '@shared/three/useDispose'
import { fmt, lin, useVals } from '@shared/vals'
import { curvedSection, hookStress } from '../lib/members.ts'
import { stressColor } from './stressColor.ts'

export default function L16Curved() {
  const [v, set] = useVals({ P: 20, ri: 40, h: 60, bi: 40, bo: 20 })
  const s = curvedSection(v.ri, v.h, v.bi, v.bo)
  const at = (r: number) => hookStress(s, v.P * 1000, r)
  const k = 2.2 / (v.ri + v.h) // scene units per mm
  const rs = lin(v.ri, s.ro, 100)
  const most = Math.max(Math.abs(at(v.ri).curved), Math.abs(at(s.ro).curved), 1e-9)

  // The hook: the section swept round the centre of curvature from the tip (angle −180°) under the load to the
  // shank on top (angle 90°). The section level with the centre (angle 0) is the one under study: the load, on a
  // line through the centre, gives it the force P and the moment P r_c. Its face is coloured by the stress.
  const geometry = useMemo(() => {
    const section = curvedSection(v.ri, v.h, v.bi, v.bo)
    const scale = 2.2 / (v.ri + v.h)
    const corners = (phi: number): Vec3[] =>
      [
        [v.ri, -v.bi / 2],
        [section.ro, -v.bo / 2],
        [section.ro, v.bo / 2],
        [v.ri, v.bi / 2],
      ].map(([r, y]) => [r * scale * Math.cos(phi), y * scale, r * scale * Math.sin(phi)])
    const flat: number[] = []
    const angles = lin(-Math.PI, Math.PI / 2, 60)
    angles.slice(1).forEach((phi, i) => {
      const a = corners(angles[i]),
        b = corners(phi)
      for (let j = 0; j < 4; j++) {
        const n = (j + 1) % 4
        flat.push(...a[j], ...a[n], ...b[n], ...a[j], ...b[n], ...b[j])
      }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
    g.computeVertexNormals()
    return g
  }, [v.ri, v.h, v.bi, v.bo])
  useDispose(geometry)

  const face = useMemo(() => {
    const section = curvedSection(v.ri, v.h, v.bi, v.bo)
    const scale = 2.2 / (v.ri + v.h)
    const top = Math.max(
      Math.abs(hookStress(section, 1, v.ri).curved),
      Math.abs(hookStress(section, 1, section.ro).curved),
    )
    const flat: number[] = [],
      colors: number[] = []
    const steps = lin(v.ri, section.ro, 30)
    const vertex = (r: number, side: number) => {
      flat.push(r * scale, (side * section.width(r) * scale) / 2, 0)
      colors.push(...stressColor(hookStress(section, 1, r).curved / top))
    }
    steps.slice(1).forEach((r, i) => {
      vertex(steps[i], -1)
      vertex(r, -1)
      vertex(r, 1)
      vertex(steps[i], -1)
      vertex(r, 1)
      vertex(steps[i], 1)
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    return g
  }, [v.ri, v.h, v.bi, v.bo])
  useDispose(face)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: H - 80 },
      [
        { x: rs, y: rs.map((r) => at(r).curved), color: C.orange, label: 'curved beam' },
        { x: rs, y: rs.map((r) => at(r).straight), color: C.blue, label: 'straight-beam formula' },
      ],
      { xlabel: 'radius r (mm)', ylabel: 'stress (MPa), tension +', xr: [v.ri, s.ro] },
    )
  }
  return (
    <LabSplit
      title="Crane hook — stress in a curved beam"
      sub="the inner fibre carries more than the straight-beam formula says"
      cam={{ dist: 10.5, az: -90, el: 30, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\sigma_i=${fmt(at(v.ri).curved, 1)},\\ \\sigma_o=${fmt(at(s.ro).curved, 1)}\\ \\text{MPa}\\quad r_c=${fmt(s.rc, 1)},\\ R=${fmt(s.R, 1)},\\ e=${fmt(s.e, 2)}\\ \\text{mm}\\quad \\sigma_i/\\sigma_{i,straight}=${v.P > 0 ? fmt(at(v.ri).curved / at(v.ri).straight, 2) : '\\text{--}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="hook load"
            def="Load hanging at the centre of curvature."
            min={0}
            max={60}
            step={1}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="ri"
            label="r_i"
            name="inner radius"
            def="Radius of the inner face at the section."
            min={20}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="depth"
            def="Depth of the section, inner to outer face."
            min={30}
            max={90}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="bi"
            label="b_i"
            name="inner width"
            def="Width of the section at the inner face."
            min={20}
            max={70}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="bo"
            label="b_o"
            name="outer width"
            def="Width of the section at the outer face."
            min={10}
            max={70}
            step={5}
            unit=" mm"
          />
          <Note>
            The coloured face is the most loaded section: red tension, blue compression. The load acts
            straight through the centre of curvature, so the section carries the force P and the moment P r_c.
          </Note>
        </>
      }
    >
      <mesh geometry={geometry}>
        <meshLambertMaterial
          color="#8fa3c7"
          side={THREE.DoubleSide}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={face}>
        <meshBasicMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
      <Path
        points={[
          [s.R * k, -v.bi * k, 0.01],
          [s.R * k, v.bi * k, 0.01],
        ]}
        color="#ffffff"
        width={3}
      />
      <Seg a={[0, 0, s.rc * k]} b={[0, 0, s.ro * k + 0.3]} r={0.12} color="#8fa3c7" />
      <group position={[0, 0, -v.ri * k]}>
        <Arrow dir={[0, 0, -1]} len={1.6} color="#ffb347" th={0.03} head={0.2} />
      </group>
      <Label position={[0.3, 0, -v.ri * k - 1.6]}>P</Label>
      <Pt p={[0, 0, 0]} r={0.05} />
      <Label position={[-0.2, 0, 0.25]}>centre of curvature</Label>
      <Label position={[s.R * k, 0, -0.45]}>r = R: neutral in bending</Label>
      <Label position={[s.rc * k, 0, 0.9]}>{`most stressed section, ${fmt(most, 0)} MPa`}</Label>
      <Label position={[0.5, 0, s.ro * k + 0.3]}>shank</Label>
    </LabSplit>
  )
}
