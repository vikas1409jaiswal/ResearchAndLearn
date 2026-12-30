import { Line } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { planeCut } from '../math/solid.ts'

/**
 * Cuts a mesh with a movable plane: what is beyond the plane is left out, and the outline of the section is drawn
 * on the plane.
 */
export function Section({
  geometry,
  axis,
  at,
  size = 3,
  color = '#7ea3ff',
}: {
  geometry: THREE.BufferGeometry
  axis: 'x' | 'y' | 'z'
  at: number
  /** Side of the square that shows the plane */
  size?: number
  color?: string
}) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    gl.localClippingEnabled = true
  }, [gl])
  const k = axis === 'x' ? 0 : axis === 'y' ? 1 : 2
  const plane = useMemo(() => {
    const normal = new THREE.Vector3().setComponent(k, -1)
    return new THREE.Plane(normal, at)
  }, [k, at])
  const positions = geometry.getAttribute('position').array
  const indices = geometry.index?.array ?? Array.from({ length: positions.length / 3 }, (_, i) => i)
  const outline = planeCut(positions, indices, k, at).flat()
  return (
    <group>
      <mesh geometry={geometry}>
        <meshLambertMaterial color={color} side={THREE.DoubleSide} clippingPlanes={[plane]} />
      </mesh>
      <mesh
        position={new THREE.Vector3().setComponent(k, at)}
        rotation={[axis === 'y' ? Math.PI / 2 : 0, axis === 'x' ? Math.PI / 2 : 0, 0]}
      >
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {outline.length > 1 && <Line segments points={outline} color="#ff5560" lineWidth={3} />}
    </group>
  )
}
