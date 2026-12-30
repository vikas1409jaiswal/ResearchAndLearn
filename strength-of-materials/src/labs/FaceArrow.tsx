import { Arrow, Label } from '@shared/three/parts/basic'
import { add, scale, type Vec3 } from '@shared/three/math/vec'

/**
 * A stress on a face: `along` is the unit vector of the positive sense, `at` the centre of the face. A normal
 * stress (along the outward normal) points out in tension and in towards the face in compression.
 */
export function FaceArrow({
  at,
  along,
  value,
  len,
  color,
  normal = false,
  label,
}: {
  at: Vec3
  along: Vec3
  value: number
  len: number
  color: string
  normal?: boolean
  label?: string
}) {
  if (len < 0.03) return null
  const sign = value < 0 ? -1 : 1
  const from = normal
    ? value < 0
      ? add(at, scale(along, len))
      : at
    : add(at, scale(along, (-sign * len) / 2))
  const end = add(at, scale(along, normal ? len + 0.2 : len / 2 + 0.2))
  return (
    <>
      <group position={from}>
        <Arrow dir={scale(along, sign)} len={len} color={color} th={0.03} head={Math.min(0.16, len / 2)} />
      </group>
      {label && <Label position={end}>{label}</Label>}
    </>
  )
}
