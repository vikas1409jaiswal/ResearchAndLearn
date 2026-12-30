// An arrow that shows a vector at a point of the body it acts on.
import { Arrow } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { add, length, scale, unit, type Vec3 } from '@shared/three/math/vec'

interface Props {
  at: Vec3
  v: Vec3
  color: string
  /** Scene units for one unit of v */
  per?: number
  label?: string
}

export function Vector({ at, v, color, per = 1, label }: Props) {
  const size = length(v) * per
  if (size < 0.02) return null
  return (
    <group position={at}>
      <Arrow dir={unit(v)} len={size} color={color} th={0.028} head={Math.min(0.22, size / 2)} />
      {label && <Label position={add(scale(unit(v), size), [0, 0, 0.18])}>{label}</Label>}
    </group>
  )
}
