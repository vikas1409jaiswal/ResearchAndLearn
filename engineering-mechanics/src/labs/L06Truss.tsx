import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Pt, Seg } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { solveTruss, tripod } from '../lib/statics'
import { Vector } from './Vector'

const NAMES = ['AB', 'BC', 'CA', 'AD', 'BD', 'CD']
const colour = (f: number) => (f > 0.05 ? '#5b8cff' : f < -0.05 ? '#ff5560' : '#8ea2c8')

export default function L06Truss() {
  const [v, set] = useVals({ P: 20, H: 8, dir: 0, h: 2.5 })
  const truss = tripod(4, v.h)
  const a = (v.dir * Math.PI) / 180
  const load: [number, number, number] = [v.H * Math.cos(a), v.H * Math.sin(a), -v.P]
  const s = solveTruss(truss, [{ joint: 3, force: load }])!
  return (
    <Lab
      title="A space truss"
      sub="six members, four joints, three equations at each"
      cam={{ az: -55, el: 28, dist: 10, target: [0, 0, 1] }}
      readout={
        s.forces.map((f, i) => `F_{${NAMES[i]}}=${fmt(Math.abs(f) < 1e-9 ? 0 : f, 1)}`).join('\\quad ') +
        '\\ \\text{kN}'
      }
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="downward load at D"
            def="The vertical force on the top joint."
            min={0}
            max={60}
            step={2}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="H"
            label="H"
            name="horizontal load at D"
            def="A sideways force, such as wind."
            min={0}
            max={30}
            step={1}
            unit=" kN"
          />
          <Sl
            v={v}
            set={set}
            k="dir"
            label="\psi"
            name="direction of the horizontal load"
            def="Measured from the x axis, towards A."
            min={0}
            max={360}
            step={15}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="height of D"
            def="A low truss has nearly level legs, which need large forces to hold the load."
            min={0.5}
            max={4}
            step={0.1}
            unit=" m"
          />
          <Note>Blue members are in tension, red in compression, grey carry nothing.</Note>
        </>
      }
    >
      {truss.members.map(([i, j], k) => (
        <Seg
          key={k}
          a={truss.joints[i]}
          b={truss.joints[j]}
          r={0.02 + Math.min(0.09, Math.abs(s.forces[k]) / 500)}
          color={colour(s.forces[k])}
        />
      ))}
      {truss.joints.map((p, i) => (
        <group key={i}>
          <Pt p={p} r={0.1} />
          <Label position={[p[0] * 1.15, p[1] * 1.15, p[2] + 0.25]}>{'ABCD'[i]}</Label>
        </group>
      ))}
      <Vector at={truss.joints[3]} v={load} color="#ffd166" per={0.04} label="load" />
    </Lab>
  )
}
