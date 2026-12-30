import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Box, Pt, Seg } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { type Vec3 } from '@shared/three/math/vec'
import { fmt, useVals } from '@shared/vals'
import { cables } from '../lib/statics'
import { Vector } from './Vector'

const CEILING = 3

export default function L01Lami() {
  const [v, set] = useVals({ W: 300, x: 0, y: 0, z: 1 })
  const knot: Vec3 = [v.x, v.y, v.z]
  // Three anchors on the ceiling, evenly spaced round a circle of radius 2
  const anchors = [90, 210, 330].map((deg): Vec3 => {
    const a = (deg * Math.PI) / 180
    return [2 * Math.cos(a), 2 * Math.sin(a), CEILING]
  })
  const T = cables(knot, anchors, [0, 0, -v.W])
  const slack = !!T && T.some((t) => t < -1e-9)
  return (
    <Lab
      title="A weight on three cables"
      sub="three unknown tensions, three equations"
      cam={{ az: -60, el: 18, dist: 11, target: [0, 0, 1.6] }}
      readout={
        T
          ? `T_1=${fmt(T[0], 1)}\\quad T_2=${fmt(T[1], 1)}\\quad T_3=${fmt(T[2], 1)}\\ \\text{N}${slack ? '\\quad\\text{a cable would have to push: it goes slack}' : ''}`
          : `\\text{the cables lie in one plane: no solution}`
      }
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="W"
            label="W"
            name="weight"
            def="The downward force at the knot."
            min={50}
            max={600}
            step={10}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label="x"
            name="knot position, x"
            def="Where the knot hangs. Outside the triangle of the anchors one tension turns negative."
            min={-2}
            max={2}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="y"
            label="y"
            name="knot position, y"
            def="The other horizontal position of the knot."
            min={-2}
            max={2}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="z"
            label="z"
            name="knot height"
            def="Close to the ceiling the cables are nearly level and the tensions grow large."
            min={0}
            max={2.8}
            step={0.1}
            unit=" m"
          />
          <Note>
            Each arrow is the pull of a cable on the knot. A red cable would need to push, which a cable
            cannot.
          </Note>
        </>
      }
    >
      {anchors.map((a, i) => (
        <group key={i}>
          <Seg a={knot} b={a} r={0.02} color={T && T[i] < -1e-9 ? '#ff5560' : '#8ea2c8'} />
          <Pt p={a} r={0.08} />
          <Label position={[a[0], a[1], a[2] + 0.25]}>{i + 1}</Label>
          {T && T[i] > 0 && (
            <Vector
              at={knot}
              v={[a[0] - knot[0], a[1] - knot[1], a[2] - knot[2]]}
              color="#ffd166"
              per={Math.min(1.8, T[i] / 250) / Math.hypot(a[0] - knot[0], a[1] - knot[1], a[2] - knot[2])}
            />
          )}
        </group>
      ))}
      <Seg a={knot} b={[knot[0], knot[1], knot[2] - 0.4]} r={0.012} color="#e6e8ec" />
      <Box size={[0.45, 0.45, 0.4]} position={[knot[0], knot[1], knot[2] - 0.6]} color="#5b8cff" />
      <Pt p={knot} r={0.08} color="#ff5560" />
    </Lab>
  )
}
