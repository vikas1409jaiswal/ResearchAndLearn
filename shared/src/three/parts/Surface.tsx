import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { colorMap, share } from '../math/color.ts'
import { contour, surfaceMesh, type Height, type Range } from '../math/surface.ts'
import type { Vec3 } from '../math/vec.ts'
import { useDispose } from '../useDispose.ts'

interface Props {
  f: Height
  x: Range
  y: Range
  /** Squares of the grid in each direction */
  n?: number
  /** Heights are multiplied by this for the picture */
  zScale?: number
  /** Number of contour lines */
  levels?: number
  /** A vertical plane, with the curve of the surface in it */
  cut?: { axis: 'x' | 'y'; at: number }
}

/** z = f(x, y), coloured from its lowest to its highest value, with contour lines and a cutting plane. */
export function Surface({ f, x, y, n = 50, zScale = 1, levels = 8, cut }: Props) {
  const height = (px: number, py: number) => f(px, py) * zScale
  const mesh = surfaceMesh(height, x, y, n)
  const key = mesh.positions.join()
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(mesh.positions, 3))
    const colors = mesh.positions.flatMap((z, i) =>
      i % 3 === 2 ? colorMap(share(z, mesh.zMin, mesh.zMax)) : [],
    )
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.setIndex(mesh.indices)
    g.computeVertexNormals()
    return g
    // The key holds every height, so the mesh is built again only when the surface changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useDispose(geometry)
  const lines = Array.from({ length: levels }, (_, i) =>
    contour(height, x, y, n, mesh.zMin + ((mesh.zMax - mesh.zMin) * (i + 0.5)) / levels),
  ).flat(2)
  const along = cut
    ? Array.from({ length: n + 1 }, (_, i): Vec3 => {
        const [a, b] = cut.axis === 'x' ? y : x
        const s = a + ((b - a) * i) / n
        const [px, py] = cut.axis === 'x' ? [cut.at, s] : [s, cut.at]
        return [px, py, height(px, py)]
      })
    : []
  const tall = Math.max(mesh.zMax - mesh.zMin, 0.5)
  return (
    <group>
      <mesh geometry={geometry}>
        <meshLambertMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
      {lines.length > 1 && <Line segments points={lines} color="#ffffff" lineWidth={1} />}
      {cut && (
        <group>
          <mesh
            position={
              cut.axis === 'x'
                ? [cut.at, (y[0] + y[1]) / 2, (mesh.zMin + mesh.zMax) / 2]
                : [(x[0] + x[1]) / 2, cut.at, (mesh.zMin + mesh.zMax) / 2]
            }
            rotation={cut.axis === 'x' ? [0, Math.PI / 2, 0] : [Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={cut.axis === 'x' ? [tall * 1.2, y[1] - y[0]] : [x[1] - x[0], tall * 1.2]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.15} side={THREE.DoubleSide} />
          </mesh>
          <Line points={along} color="#ff5560" lineWidth={3} />
        </group>
      )}
    </group>
  )
}
