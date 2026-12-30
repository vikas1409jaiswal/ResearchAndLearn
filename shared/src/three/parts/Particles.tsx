import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '../math/vec.ts'

/** Many small balls, drawn in one go: molecules, carriers, packets. */
export function Particles({
  points,
  r = 0.05,
  color = '#7ea3ff',
}: {
  points: Vec3[]
  r?: number
  color?: string
}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new THREE.Matrix4()
    points.forEach((p, i) => mesh.setMatrixAt(i, matrix.makeTranslation(...p)))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    invalidate()
  })
  return (
    <instancedMesh key={points.length} ref={ref} args={[undefined, undefined, points.length]}>
      <sphereGeometry args={[r, 12, 8]} />
      <meshLambertMaterial color={color} />
    </instancedMesh>
  )
}
