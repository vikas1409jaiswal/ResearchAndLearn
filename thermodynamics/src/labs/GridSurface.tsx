import { useMemo } from 'react'
import * as THREE from 'three'
import type { Vec3 } from '@shared/three/math/vec'
import { useDispose } from '@shared/three/useDispose'

/** A sheet through rows of points, all of one length, with a colour for each point. */
export function GridSurface({
  rows,
  color,
  opacity = 1,
}: {
  rows: Vec3[][]
  color: (row: number, i: number) => string
  opacity?: number
}) {
  const points = rows.flat()
  const colors = rows.flatMap((row, j) => row.map((_, i) => color(j, i)))
  const key = points.join() + colors.join()
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const n = rows[0].length
    g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3))
    g.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(
        colors.flatMap((c) => new THREE.Color(c).toArray()),
        3,
      ),
    )
    const index: number[] = []
    for (let j = 0; j < rows.length - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i
        index.push(a, a + 1, a + n + 1, a, a + n + 1, a + n)
      }
    g.setIndex(index)
    g.computeVertexNormals()
    return g
    // The key holds every point and colour
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  useDispose(geometry)
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors side={THREE.DoubleSide} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  )
}
