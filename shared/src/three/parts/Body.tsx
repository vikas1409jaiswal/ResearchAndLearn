import { Edges } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import { annulus, ballArc } from '../math/solid.ts'
import { add, scale, type Vec3 } from '../math/vec.ts'
import { useDispose } from '../useDispose.ts'

export type Solid = {
  color: string
  /** Centre of the solid */
  at?: Vec3
  /** Direction in which it moves in an exploded view */
  away?: Vec3
} & (
  | { shape: 'tube'; rIn: number; rOut: number; length: number }
  | { shape: 'box'; size: Vec3 }
  | { shape: 'ball'; r: number }
)

/** A ring along the z axis with a wedge of `cut` degrees taken out, so that the inside shows. */
function Tube({ rIn, rOut, length, cut }: { rIn: number; rOut: number; length: number; cut: number }) {
  const geometry = useMemo(() => {
    let shape: THREE.Shape
    if (cut > 0) {
      const from = -Math.PI / 2 + (cut * Math.PI) / 360
      const points = annulus(rIn, rOut, from, from + 2 * Math.PI - (cut * Math.PI) / 180)
      shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
    } else {
      shape = new THREE.Shape().absarc(0, 0, rOut, 0, 2 * Math.PI, false)
      if (rIn > 0) shape.holes.push(new THREE.Path().absarc(0, 0, rIn, 0, 2 * Math.PI, true))
    }
    const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, curveSegments: 48 })
    g.translate(0, 0, -length / 2)
    return g
  }, [rIn, rOut, length, cut])
  useDispose(geometry)
  return <primitive object={geometry} attach="geometry" />
}

/** A machine or device made of simple solids, which can be cut open, made see-through or taken apart. */
export function Body({
  solids,
  cut = 0,
  opacity = 1,
  explode = 0,
}: {
  solids: Solid[]
  /** Degrees of the wedge cut out of the tubes and balls, facing −y */
  cut?: number
  opacity?: number
  explode?: number
}) {
  return (
    <group>
      {solids.map((s, i) => (
        <mesh
          key={i}
          position={add(s.at ?? [0, 0, 0], scale(s.away ?? [0, 0, 0], explode))}
          // A ball's poles are turned to z, as the other solids have it
          rotation={[s.shape === 'ball' ? Math.PI / 2 : 0, 0, 0]}
        >
          {s.shape === 'tube' && <Tube rIn={s.rIn} rOut={s.rOut} length={s.length} cut={cut} />}
          {s.shape === 'box' && <boxGeometry args={s.size} />}
          {s.shape === 'ball' && <sphereGeometry args={[s.r, 48, 32, ...ballArc(cut)]} />}
          <meshLambertMaterial
            color={s.color}
            side={THREE.DoubleSide}
            transparent={opacity < 1}
            opacity={opacity}
          />
          {s.shape === 'box' && <Edges color="#ffffff" />}
        </mesh>
      ))}
    </group>
  )
}
