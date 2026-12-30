import { useMemo } from 'react'
import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C } from '@shared/draw'
import { Arrow, Axes, Box, Label, Path } from '@shared/three/parts/basic'
import { add, scale, unit, type Vec3 } from '@shared/three/math/vec'
import { useDispose } from '@shared/three/useDispose'
import { fmt, useVals } from '@shared/vals'
import { cubeSection, normalFrom, principalStresses, traction } from '../lib/stress.ts'
import { drawMohr } from './mohrDraw.ts'

const RAD = Math.PI / 180
const tidy = (x: number) => (Math.abs(x) < 1e-6 ? 0 : x)

export default function L14StressPoint() {
  const [v, set] = useVals({ sx: 80, sy: 20, sz: -40, txy: 30, tyz: 0, tzx: 0, phi: 30, th: 60 })
  const n = normalFrom(v.phi * RAD, v.th * RAD)
  const { t, normal, shear, shearVec } = traction(v, n)
  const principal = principalStresses(v)
  const big = Math.max(...principal.map(Math.abs), 1)
  const L = (s: number) => (1.7 * s) / big

  const corners = cubeSection(n, 1)
  const geometry = useMemo(() => {
    const points = cubeSection(normalFrom(v.phi * RAD, v.th * RAD), 1)
    const g = new THREE.BufferGeometry()
    const flat = points.slice(1, -1).flatMap((p, i) => [points[0], p, points[i + 2]])
    g.setAttribute('position', new THREE.Float32BufferAttribute(flat.flat(), 3))
    g.computeVertexNormals()
    return g
  }, [v.phi, v.th])
  useDispose(geometry)

  const arrow = (vec: Vec3, color: string, name: string) => {
    const len = L(Math.hypot(...vec))
    if (len < 0.05) return null
    const dir = unit(vec)
    return (
      <>
        <Arrow dir={dir} len={len} color={color} th={0.03} head={Math.min(0.18, len / 2)} />
        <Label position={scale(dir, len + 0.18)}>{name}</Label>
      </>
    )
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) =>
    drawMohr(g, W, H, principal, [{ s: normal, t: shear, color: C.orange, label: 'this plane' }])

  return (
    <LabSplit
      title="Stress at a point — the traction on any plane"
      sub="turn the plane through the cube; its stress always lies between the three Mohr circles"
      cam={{ dist: 6.5, az: -55, el: 22, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\mathbf t=(${fmt(tidy(t[0]), 0)},\\ ${fmt(tidy(t[1]), 0)},\\ ${fmt(tidy(t[2]), 0)})\\quad \\sigma_n=${fmt(tidy(normal), 1)}\\quad \\tau=${fmt(tidy(shear), 1)}\\quad \\sigma_{1,2,3}=${principal.map((s) => fmt(tidy(s), 0)).join(',\\ ')}\\ \\text{MPa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="sx"
            label="\sigma_x"
            name="normal stress x"
            def="Normal stress on the face facing +x."
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="\sigma_y"
            name="normal stress y"
            def="Normal stress on the face facing +y."
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="sz"
            label="\sigma_z"
            name="normal stress z"
            def="Normal stress on the face facing +z."
            min={-100}
            max={100}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="txy"
            label="\tau_{xy}"
            name="shear stress xy"
            def="Shear on the x-face towards y, equal to that on the y-face towards x."
            min={-60}
            max={60}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="tyz"
            label="\tau_{yz}"
            name="shear stress yz"
            def="Shear on the y-face towards z."
            min={-60}
            max={60}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="tzx"
            label="\tau_{zx}"
            name="shear stress zx"
            def="Shear on the z-face towards x."
            min={-60}
            max={60}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="phi"
            label="\varphi"
            name="azimuth of the normal"
            def="Angle of the plane's normal about z, measured from x."
            min={0}
            max={360}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="th"
            label="\theta"
            name="polar angle of the normal"
            def="Angle between the plane's normal and the z axis."
            min={0}
            max={180}
            step={5}
            unit="°"
          />
          <Note>
            White is the unit normal n, orange the traction t = σn, green its part along n and red its part in
            the plane. When the plane is principal, the red arrow disappears.
          </Note>
        </>
      }
    >
      <Box size={[2, 2, 2]} color="#5b8cff" opacity={0.08} />
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#5b8cff" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <Path points={[...corners, corners[0]]} color="#9db8ff" />
      <Arrow dir={n} len={1} color="#ffffff" th={0.018} head={0.12} />
      <Label position={add(scale(n, 1.15), [0, 0, 0.22])}>n</Label>
      {arrow(t, '#ffb347', 't')}
      {arrow(scale(n, normal), '#3ddc84', 'σₙ')}
      {arrow(shearVec, '#ff5560', 'τ')}
      <group position={[-1.5, -1.5, -1.5]}>
        <Axes len={0.7} />
      </group>
    </LabSplit>
  )
}
