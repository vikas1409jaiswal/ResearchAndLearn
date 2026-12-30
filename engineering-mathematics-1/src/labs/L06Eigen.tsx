import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Frame, Path } from '@shared/three/parts/basic'
import { fmt, useVals } from '@shared/vals'
import { eigen2 } from '../lib/eigen'

export default function L06Eigen() {
  const [v, set] = useVals({ a: 1.5, b: 0.6, c: 0.6, d: 1, e: 0.6 })
  const found = eigen2(v.a, v.b, v.c, v.d)
  const matrix = [v.a, v.b, 0, 0, v.c, v.d, 0, 0, 0, 0, v.e, 0, 0, 0, 0, 1]
  const lines: { to: [number, number, number]; value: number }[] = [
    ...(found.real
      ? found.vectors.map((u, i) => ({
          to: [u[0], u[1], 0] as [number, number, number],
          value: found.values[i],
        }))
      : []),
    { to: [0, 0, 1], value: v.e },
  ]
  const values = found.real
    ? `\\lambda_1=${fmt(found.values[0])}\\quad\\lambda_2=${fmt(found.values[1])}`
    : `\\lambda_{1,2}=${fmt(found.re)}\\pm ${fmt(found.im)}\\,i`
  const det = (v.a * v.d - v.b * v.c) * v.e
  return (
    <Lab
      title="A matrix acting on the unit sphere"
      sub="eigenvectors keep their line"
      cam={{ az: -70, el: 40, dist: 9, target: [0, 0, 0] }}
      readout={`${values}\\quad\\lambda_3=${fmt(v.e)}\\qquad\\operatorname{tr}A=${fmt(v.a + v.d + v.e)}\\quad\\det A=${fmt(det)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="a_{11}"
            name="x from x"
            def="How much of the x input appears in the x output."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="a_{12}"
            name="x from y"
            def="How much of the y input appears in the x output."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="a_{21}"
            name="y from x"
            def="How much of the x input appears in the y output."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="a_{22}"
            name="y from y"
            def="How much of the y input appears in the y output."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label="a_{33}"
            name="z from z"
            def="The stretch along z. The z axis is always an eigenvector here."
            min={-2}
            max={2}
            step={0.1}
          />
          <Note>
            The white mesh is the unit sphere; the blue surface is where the matrix sends it. Each yellow line
            is the line of an eigenvector, on both sides of the centre.
          </Note>
        </>
      }
    >
      <mesh>
        <sphereGeometry args={[1, 18, 12]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.18} />
      </mesh>
      <Frame T={matrix}>
        <mesh>
          <sphereGeometry args={[1, 40, 24]} />
          <meshLambertMaterial
            color="#5b8cff"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </Frame>
      {lines.map(({ to, value }, i) => {
        // long enough to be seen when the eigenvalue is small
        const reach = Math.max(Math.abs(value), 1.3)
        const end = to.map((x) => x * reach) as [number, number, number]
        return (
          <Path
            key={i}
            points={[end.map((x) => -x) as [number, number, number], end]}
            color="#ffd166"
            width={3}
          />
        )
      })}
      <Axes len={2.4} th={0.012} />
    </Lab>
  )
}
