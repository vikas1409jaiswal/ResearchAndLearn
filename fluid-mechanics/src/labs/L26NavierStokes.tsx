import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { AxisFrame } from '@shared/three/parts/AxisFrame'
import { Box, Label } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, useVals } from '@shared/vals'
import { stress, traction } from '../lib/motion.ts'
import { Vector } from './Vector.tsx'

export default function L26NavierStokes() {
  const [v, set] = useVals({ p: 2, mu: 1, ux: 0, uy: 3, vx: 0 })
  const sigma = stress(v.p, v.mu, [
    [v.ux, v.uy, 0],
    [v.vx, -v.ux, 0],
    [0, 0, 0],
  ])
  const normals: Vec3[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  const K = 0.18 // picture units for one pascal

  return (
    <Lab
      title="Stresses on a fluid element"
      sub="the arrows are the force per area on each face of a small cube"
      cam={{ dist: 6, az: -60, el: 28, target: [0, 0, 0] }}
      grid={false}
      readout={`\\sigma_{ij}=-p\\,\\delta_{ij}+\\mu\\left(\\dfrac{\\partial u_i}{\\partial x_j}+\\dfrac{\\partial u_j}{\\partial x_i}\\right)\\qquad \\sigma_{xx}=${fmt(sigma[0][0], 1)}\\quad \\sigma_{yy}=${fmt(sigma[1][1], 1)}\\quad \\sigma_{zz}=${fmt(sigma[2][2], 1)}\\quad \\sigma_{xy}=\\sigma_{yx}=${fmt(sigma[0][1], 1)}\\ \\text{Pa}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="p"
            label="p"
            name="pressure"
            def="The part of the stress that pushes equally on every face."
            min={0}
            max={5}
            step={0.5}
            unit=" Pa"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label="\mu"
            name="viscosity"
            def="Dynamic viscosity of the fluid."
            min={0}
            max={2}
            step={0.1}
            unit=" Pa·s"
          />
          <Sl
            v={v}
            set={set}
            k="uy"
            label="\partial u/\partial y"
            name="shear of u"
            def="Rate at which the x velocity grows with y."
            min={-3}
            max={3}
            step={0.5}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="vx"
            label="\partial v/\partial x"
            name="shear of v"
            def="Rate at which the y velocity grows with x."
            min={-3}
            max={3}
            step={0.5}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="ux"
            label="\partial u/\partial x"
            name="stretching rate"
            def="Rate of stretching along x; y shrinks at the same rate so that volume is kept."
            min={-3}
            max={3}
            step={0.5}
            unit=" s⁻¹"
          />
          <Note>
            White arrows are the normal stress on a face and orange arrows the shear stress. Set the two
            shears equal and opposite: the element spins and the shear stress vanishes.
          </Note>
        </>
      }
    >
      <Box size={[1.6, 1.6, 1.6]} color="#4da3ff" opacity={0.3} />
      {normals.map((n, i) => {
        const t = traction(sigma, n)
        const along = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]
        const face = n.map((c) => c * 0.8) as Vec3
        const normal = n.map((c) => c * along * K) as Vec3
        const shear = t.map((c, k) => (c - along * n[k]) * K) as Vec3
        // A push is drawn ending on the face, a pull starting on it
        const from = face.map((c, k) => (along < 0 ? c - normal[k] : c)) as Vec3
        return (
          <group key={i}>
            <Vector at={from} v={normal} color="#ffffff" th={0.03} />
            <Vector
              at={n.map((c, k) => c * 0.85 - shear[k] / 2) as Vec3}
              v={shear}
              color="#ffb347"
              th={0.035}
            />
          </group>
        )
      })}
      <AxisFrame from={[-2.2, -2.2, -1.6]} to={[1.6, 1.6, 1.8]} names={['x', 'y', 'z']} />
      <Label position={[0, 0, 0]}>element</Label>
    </Lab>
  )
}
