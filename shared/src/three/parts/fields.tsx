import { colorMap, share } from '../math/color.ts'
import { fieldLine, type Field } from '../math/field.ts'
import { length, sub, unit, type Vec3 } from '../math/vec.ts'
import { Arrow, Path } from './basic.tsx'

const rgb = (value: number) =>
  '#' +
  colorMap(value)
    .map((c) =>
      Math.round(c * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')

/** Arrows of a field at the given points. A longer and lighter arrow is a stronger field. */
export function VectorField({ field, at, size = 0.5 }: { field: Field; at: Vec3[]; size?: number }) {
  const values = at.map(field)
  const strengths = values.map(length).filter(Number.isFinite)
  const most = Math.max(...strengths, 0)
  return (
    <group>
      {at.map((p, i) => {
        const strength = share(length(values[i]), 0, most)
        if (!(length(values[i]) > 0) || !Number.isFinite(strength)) return null
        const len = size * (0.3 + 0.7 * strength)
        return (
          <group key={i} position={p}>
            <Arrow dir={unit(values[i])} len={len} color={rgb(0.3 + 0.7 * strength)} head={len * 0.35} />
          </group>
        )
      })}
    </group>
  )
}

/** Field lines from the seeds, each with an arrow head that shows the direction of the field. */
export function FieldLines({
  field,
  seeds,
  ds = 0.08,
  steps = 100,
  inside,
  color = '#ffd166',
}: {
  field: Field
  seeds: Vec3[]
  ds?: number
  steps?: number
  inside?: (p: Vec3) => boolean
  color?: string
}) {
  return (
    <group>
      {seeds.map((seed, i) => {
        const line = fieldLine(field, seed, ds, steps, inside)
        if (line.length < 2) return null
        const middle = Math.floor((line.length - 1) / 2)
        const along = unit(sub(line[middle + 1], line[middle]))
        return (
          <group key={i}>
            <Path points={line} color={color} />
            <group position={line[middle]}>
              <Arrow
                dir={ds < 0 ? (along.map((c) => -c) as Vec3) : along}
                len={0.12}
                color={color}
                th={0.008}
              />
            </group>
          </group>
        )
      })}
    </group>
  )
}
