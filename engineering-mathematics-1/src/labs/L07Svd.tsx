import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Frame, Path, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { rankK, svd, type Matrix3 } from '../lib/svd'

export default function L07Svd() {
  const [v, set] = useVals({ sx: 1.8, sy: 1.1, sz: 0.6, p: 0.8, q: 0.4, k: 3 })
  const A: Matrix3 = [
    [v.sx, v.p, 0],
    [0, v.sy, v.q],
    [0, 0, v.sz],
  ]
  const { u, s } = svd(A)
  const M = rankK(A, v.k)
  const T = [...M[0], 0, ...M[1], 0, ...M[2], 0, 0, 0, 0, 1]
  const error = v.k < 3 ? s[v.k] : 0
  return (
    <Lab
      title="Sphere to ellipsoid: the singular values"
      sub="the half-axes of the image of the unit sphere"
      cam={{ az: -65, el: 30, dist: 9.5, target: [0, 0, 0] }}
      readout={`\\sigma=(${s.map((x) => fmt(x)).join(',\\ ')})\\qquad\\text{rank shown}=${v.k}\\quad\\|A-A_{${v.k}}\\|=${fmt(error)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="sx"
            label="s_x"
            name="stretch along x"
            def="The first diagonal entry of the matrix."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="sy"
            label="s_y"
            name="stretch along y"
            def="The second diagonal entry of the matrix."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="sz"
            label="s_z"
            name="stretch along z"
            def="The third diagonal entry. At 0 the matrix loses a rank."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="p"
            label="p"
            name="shear of x by y"
            def="How much of y is added to x."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="q"
            label="q"
            name="shear of y by z"
            def="How much of z is added to y."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label="k"
            name="rank kept"
            def="How many terms of the decomposition are used: 3 is the whole matrix, 1 keeps only the largest singular value."
            min={1}
            max={3}
            step={1}
          />
          <Note>
            The white mesh is the unit sphere. The coloured surface is its image under the matrix of the
            chosen rank. The lines are the half-axes σᵢuᵢ.
          </Note>
        </>
      }
    >
      <mesh>
        <sphereGeometry args={[1, 18, 12]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.18} />
      </mesh>
      <Frame T={T}>
        <mesh>
          <sphereGeometry args={[1, 40, 24]} />
          <meshLambertMaterial
            color="#5b8cff"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </Frame>
      {u.map((axis, i) => {
        if (i >= v.k || s[i] < 0.05) return null
        const end = axis.map((x) => x * s[i]) as Vec3
        return (
          <group key={i}>
            <Path points={[[0, 0, 0], end]} color={['#ffd166', '#3ddc84', '#ff5560'][i]} width={4} />
            <Label position={end}>{`σ${'₁₂₃'[i]}`}</Label>
          </group>
        )
      })}
      <Axes len={2.8} th={0.01} />
    </Lab>
  )
}
