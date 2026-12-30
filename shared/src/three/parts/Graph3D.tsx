import { between } from '../math/layout.ts'
import type { Vec3 } from '../math/vec.ts'
import { Label, Path, Pt } from './basic.tsx'

export interface GraphNode {
  id: string
  at: Vec3
  label?: string
  /** Written under the label, so that the colour is not the only sign */
  state?: string
  color?: string
}
export interface Message {
  from: string
  to: string
  /** How far it has come, from 0 to 1 */
  t: number
}

/** Nodes and links with states, and messages on their way: trees, networks, automata. */
export function Graph3D({
  nodes,
  links,
  messages = [],
  r = 0.16,
}: {
  nodes: GraphNode[]
  links: [string, string][]
  messages?: Message[]
  r?: number
}) {
  const at = new Map(nodes.map((n) => [n.id, n.at]))
  return (
    <group>
      {links.map(([a, b]) => {
        const p = at.get(a),
          q = at.get(b)
        return p && q && <Path key={`${a}-${b}`} points={[p, q]} color="#8fa3c7" />
      })}
      {nodes.map((n) => (
        <group key={n.id}>
          <Pt p={n.at} r={r} color={n.color ?? '#5b8cff'} />
          <Label position={[n.at[0], n.at[1], n.at[2] + r * 2]}>
            {n.label ?? n.id}
            {n.state && ` · ${n.state}`}
          </Label>
        </group>
      ))}
      {messages.map((m, i) => {
        const p = at.get(m.from),
          q = at.get(m.to)
        return p && q && <Pt key={i} p={between(p, q, m.t)} r={r * 0.5} color="#ffd166" />
      })}
    </group>
  )
}
