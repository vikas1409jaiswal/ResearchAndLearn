import { Arrow } from '@shared/three/parts/basic'
import { length, unit, type Vec3 } from '@shared/three/math/vec'

/** An arrow from `at` along the vector `v`, as long as `v`. */
export function Vector({ at, v, color, th = 0.025 }: { at: Vec3; v: Vec3; color: string; th?: number }) {
  const len = length(v)
  if (!(len > 0.02)) return null
  return (
    <group position={at}>
      <Arrow dir={unit(v)} len={len} color={color} th={th} head={Math.min(len * 0.4, th * 7)} />
    </group>
  )
}
