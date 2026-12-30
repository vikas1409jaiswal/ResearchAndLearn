import { useMemo } from 'react'
import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { fmt, useVals } from '@shared/vals'
import { rank, solutions, solve, threePlanes } from '../lib/linear'

const COLOURS = ['#ff8a5c', '#5b8cff', '#3ddc84']

/** A square piece of the plane n·x = d, round the point of the plane nearest to the origin. */
function Plane({ n, d, color }: { n: number[]; d: number; color: string }) {
  const [a, b, c] = n
  const { position, turn } = useMemo(() => {
    const normal = new THREE.Vector3(a, b, c)
    return {
      position: normal.clone().multiplyScalar(d / normal.lengthSq()),
      turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize()),
    }
  }, [a, b, c, d])
  return (
    <mesh position={position} quaternion={turn}>
      <planeGeometry args={[4.5, 4.5]} />
      <meshLambertMaterial
        color={color}
        transparent
        opacity={0.4}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}

/** The line where two planes meet; nothing when they are parallel. */
function meeting(n1: number[], d1: number, n2: number[], d2: number): Vec3[] | null {
  const a = new THREE.Vector3(...n1),
    b = new THREE.Vector3(...n2)
  const along = a.clone().cross(b)
  const size = along.lengthSq()
  if (size < 1e-9) return null
  // The point of the line nearest to the origin
  const point = b.clone().cross(along).multiplyScalar(d1).add(along.clone().cross(a).multiplyScalar(d2))
  point.divideScalar(size)
  along.normalize().multiplyScalar(3)
  return [point.clone().sub(along).toArray(), point.clone().add(along).toArray()] as Vec3[]
}

export default function L05Planes() {
  const [v, set] = useVals({ t: 1, s: 0 })
  const { A, b } = threePlanes(v.t, v.s)
  const kind = solutions(A, b)
  const point = kind === 'one' ? (solve(A, b) as Vec3) : null
  const lines = [
    [0, 1],
    [0, 2],
    [1, 2],
  ].map(([i, j]) => meeting(A[i], b[i], A[j], b[j]))
  const augmented = rank(A.map((row, i) => [...row, b[i]]))
  const words =
    kind === 'one'
      ? `\\text{one solution }(${point!.map((x) => fmt(x)).join(',\\ ')})`
      : kind === 'many'
        ? '\\text{a line of solutions}'
        : '\\text{no solution}'
  return (
    <Lab
      title="Three equations, three planes"
      sub="x + y + z = 1,  x − y + z = 0,  2x + (2 + t)z = 1 + s"
      cam={{ az: -35, el: 22, dist: 10, target: [0, 0, 0] }}
      grid={false}
      readout={`\\operatorname{rank}A=${rank(A)}\\quad\\operatorname{rank}[A|b]=${augmented}\\quad\\text{nullity}=${3 - rank(A)}\\quad ${words}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="t"
            label="t"
            name="tip of the third plane"
            def="Added to the z coefficient of the third equation. At 0 its left side is the sum of the other two."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="s"
            label="s"
            name="shift of the third plane"
            def="Added to the right side of the third equation. It moves the plane without turning it."
            min={-2}
            max={2}
            step={0.1}
          />
          <Note>
            Orange, blue and green are the three equations. White lines are where two planes meet; a yellow
            ball is a point on all three.
          </Note>
        </>
      }
    >
      {A.map((row, i) =>
        row.some((x) => x !== 0) ? <Plane key={i} n={row} d={b[i]} color={COLOURS[i]} /> : null,
      )}
      {lines.map((line, i) => line && <Path key={i} points={line} width={2.5} />)}
      {point && Math.hypot(...point) < 6 && <Pt p={point} r={0.12} color="#ffd166" />}
      <Axes len={2.6} th={0.012} />
    </Lab>
  )
}
