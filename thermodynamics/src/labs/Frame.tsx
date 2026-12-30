import { Label, Path } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'

/** Three axis lines from a corner of the picture, each with its name at the far end. */
export function Frame({ from, to, names }: { from: Vec3; to: Vec3; names: [string, string, string] }) {
  return (
    <group>
      {names.map((name, k) => {
        const end = from.map((c, i) => (i === k ? to[i] : c)) as Vec3
        const beyond = from.map((c, i) => (i === k ? to[i] + 0.25 : c)) as Vec3
        return (
          <group key={name}>
            <Path points={[from, end]} color="#8fa3c7" width={2} />
            <Label position={beyond}>{name}</Label>
          </group>
        )
      })}
    </group>
  )
}
