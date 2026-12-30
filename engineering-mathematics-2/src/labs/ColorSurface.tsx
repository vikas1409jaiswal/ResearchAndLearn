// A surface z = height(x, y) whose colour carries a second quantity, such as the phase of a complex value.
import { useMemo } from 'react'
import * as THREE from 'three'
import { surfaceMesh, type Height, type Range } from '@shared/three/math/surface'
import { useDispose } from '@shared/three/useDispose'

interface Props {
  height: Height
  /** Red, green and blue, each from 0 to 1 */
  color: (x: number, y: number) => [number, number, number]
  x: Range
  y: Range
  n?: number
}

export function ColorSurface({ height, color, x, y, n = 80 }: Props) {
  const mesh = surfaceMesh(height, x, y, n)
  const colors: number[] = []
  for (let i = 0; i < mesh.positions.length; i += 3)
    colors.push(...color(mesh.positions[i], mesh.positions[i + 1]))
  const key = mesh.positions.join() + colors.join()
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(mesh.positions, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.setIndex(mesh.indices)
    g.computeVertexNormals()
    return g
    // The key holds every height and colour, so the mesh is built again only when the picture changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useDispose(geometry)
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
    </mesh>
  )
}
