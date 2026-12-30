import { useMemo } from 'react'
import * as THREE from 'three'
import { colorMap, share } from '../math/color.ts'
import { deform } from '../math/solid.ts'
import type { Vec3 } from '../math/vec.ts'
import { useDispose } from '../useDispose.ts'

/**
 * A mesh moved by a displacement, magnified by `factor` and coloured by how far each point moved. The shape
 * before loading stays as a faint net.
 */
export function Deformed({
  geometry,
  displacement,
  factor = 1,
  ghost = true,
}: {
  geometry: THREE.BufferGeometry
  displacement: (p: Vec3) => Vec3
  factor?: number
  ghost?: boolean
}) {
  const moved = deform(geometry.getAttribute('position').array, displacement, factor)
  const key = moved.positions.join()
  const shaped = useMemo(() => {
    const g = geometry.clone()
    g.setAttribute('position', new THREE.Float32BufferAttribute(moved.positions, 3))
    const most = Math.max(...moved.moved, 0)
    const colors = moved.moved.flatMap((m) => colorMap(share(m, 0, most)))
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
    // The key holds every position, so the shape is built again only when it changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry, key])
  useDispose(shaped)
  return (
    <group>
      <mesh geometry={shaped}>
        <meshLambertMaterial vertexColors />
      </mesh>
      {ghost && (
        <mesh geometry={geometry}>
          <meshBasicMaterial color="#8fa3c7" wireframe transparent opacity={0.15} />
        </mesh>
      )}
    </group>
  )
}
