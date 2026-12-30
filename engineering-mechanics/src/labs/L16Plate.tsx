import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Box, Pt, Seg } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { scale, type Vec3 } from '@shared/three/math/vec'
import { fmt, useVals } from '@shared/vals'
import { plate } from '../lib/statics'
import { Vector } from './Vector'

const A = 4,
  B = 2.5,
  W = 200
const PER = 0.006 // scene units for 1 N

export default function L16Plate() {
  const [v, set] = useVals({ P: 100, px: 3, py: 1.5, h: 2 })
  const s = plate(A, B, v.h, W, v.P, v.px, v.py)!
  const cableForce = scale(s.cable, s.T)
  return (
    <Lab
      title="A plate on a ball joint, a hinge and a cable"
      sub="six unknowns, six equations of equilibrium"
      cam={{ az: -65, el: 25, dist: 12, target: [2, 1, 0.8] }}
      readout={`T=${fmt(s.T, 1)}\\quad \\mathbf A=(${s.A.map((x) => fmt(x, 1)).join(',\\ ')})\\quad B_y=${fmt(s.B[1], 1)}\\quad B_z=${fmt(s.B[2], 1)}\\ \\text{N}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="extra load"
            def="A downward force on the plate, besides its own weight of 200 N."
            min={0}
            max={300}
            step={10}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="px"
            label="p_x"
            name="load position along x"
            def="Measured from the ball joint A."
            min={0}
            max={4}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="py"
            label="p_y"
            name="load position along y"
            def="Measured from the ball joint A."
            min={0}
            max={2.5}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="height of the cable anchor"
            def="The cable runs from a far corner of the plate to a point h above A."
            min={0.5}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Note>
            A is a ball joint. The hinge at B, with its axis along AB, takes forces in y and z only, so the
            plate is held completely and no reaction is left over. Red: loads. Yellow: reactions and the cable
            pull.
          </Note>
        </>
      }
    >
      <Box size={[A, B, 0.08]} position={[A / 2, B / 2, 0]} color="#5b8cff" opacity={0.55} />
      <Seg a={[0, B, 0]} b={[0, 0, v.h]} r={0.02} color="#e6e8ec" />
      <Seg a={[0, 0, 0]} b={[0, 0, v.h]} r={0.04} color="#56648a" />
      <Pt p={[0, 0, 0]} r={0.13} color="#3ddc84" />
      <Pt p={[A, 0, 0]} r={0.13} color="#3ddc84" />
      <Label position={[-0.25, -0.25, 0]}>A</Label>
      <Label position={[A + 0.25, -0.25, 0]}>B</Label>
      <Vector at={[A / 2, B / 2, 0]} v={[0, 0, -W]} color="#ff5560" per={PER} label="W" />
      <Vector at={[v.px, v.py, 0]} v={[0, 0, -v.P]} color="#ff5560" per={PER} label="P" />
      <Vector at={[0, B, 0] as Vec3} v={cableForce} color="#ffd166" per={PER} label="T" />
      <Vector at={[0, 0, 0]} v={s.A} color="#ffd166" per={PER} />
      <Vector at={[A, 0, 0]} v={s.B} color="#ffd166" per={PER} />
    </Lab>
  )
}
