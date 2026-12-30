import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Path, Pt, Seg } from '@shared/three/parts/basic'
import { add, scale, unit, type Vec3 } from '@shared/three/math/vec'
import { fmt, useVals } from '@shared/vals'
import { wrench } from '../lib/statics'
import { Vector } from './Vector'

const PER = 0.12 // scene units for 1 N
const show = (v: Vec3) => `(${v.map((x) => fmt(x, 1)).join(',\\ ')})`

export default function L07Resultant() {
  const [v, set] = useVals({ f1: 10, f2: 8, f3: 6, c: 0 })
  const loads = [
    { at: [2, 0, 0] as Vec3, force: [0, v.f1, 0] as Vec3 },
    { at: [0, 2, 0] as Vec3, force: [0, 0, v.f2] as Vec3 },
    { at: [0, 0, 2] as Vec3, force: [v.f3, 0, 0] as Vec3 },
  ]
  const couple: Vec3 = [0, 0, v.c]
  const w = wrench(loads, couple)
  const axis = w.point && unit(w.R)
  return (
    <Lab
      title="Three forces and a couple, reduced to a wrench"
      sub="one force along one line, and a couple about that line"
      cam={{ az: -50, el: 25, dist: 11, target: [0, 0, 0.8] }}
      readout={`\\mathbf R=${show(w.R)}\\ \\text{N}\\quad \\mathbf M_O=${show(w.M)}\\ \\text{N·m}\\quad p=${w.pitch === undefined ? '\\text{none}' : fmt(w.pitch)}\\ \\text{m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="f1"
            label="F_1"
            name="force at (2, 0, 0), along y"
            def="Negative values turn it round."
            min={-15}
            max={15}
            step={1}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="f2"
            label="F_2"
            name="force at (0, 2, 0), along z"
            def="Negative values turn it round."
            min={-15}
            max={15}
            step={1}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="f3"
            label="F_3"
            name="force at (0, 0, 2), along x"
            def="Negative values turn it round."
            min={-15}
            max={15}
            step={1}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="C"
            name="couple about z"
            def="A pure moment. It changes the moment about O and never the resultant."
            min={-30}
            max={30}
            step={1}
            unit=" N·m"
          />
          <Note>
            Blue: the forces. Red: their resultant, placed on the wrench axis (white). Yellow: the couple that
            goes with it, along the same line. The pitch p is that couple divided by R.
          </Note>
        </>
      }
    >
      <Axes len={2.4} th={0.012} />
      {loads.map((l, i) => (
        <group key={i}>
          <Seg a={[0, 0, 0]} b={l.at} r={0.02} color="#56648a" />
          <Pt p={l.at} r={0.06} />
          <Vector at={l.at} v={l.force} color="#5b8cff" per={PER} label={`F${i + 1}`} />
        </group>
      ))}
      {w.point && axis && (
        <group>
          <Path points={[add(w.point, scale(axis, -4)), add(w.point, scale(axis, 4))]} width={2} />
          <Vector at={w.point} v={w.R} color="#ff5560" per={PER} label="R" />
          <Vector at={add(w.point, [0, 0, 0.12])} v={w.along} color="#ffd166" per={0.06} />
          <Pt p={w.point} r={0.08} color="#ff5560" />
        </group>
      )}
      {!w.point && <Vector at={[0, 0, 0]} v={w.M} color="#ffd166" per={0.06} label="M" />}
    </Lab>
  )
}
