import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Label, Path } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { cssColor } from '@shared/three/math/color'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { joukowski, wing } from '../lib/viscous.ts'
import { Vector } from './Vector.tsx'

export function WingLab() {
  const [v, set] = useVals({ al: 6, AR: 6 })
  const clock = useClock(4)
  const section = joukowski(v.al, 0.1, 0.06)
  const w = wing(section.CL, v.AR)
  const chord = 1.4
  const half = (v.AR * chord) / 2
  const al = (v.al * Math.PI) / 180
  // The section, turned to the angle of attack; the stream is along x
  const profile = section.surf
    .filter((_, i) => i % 6 === 0)
    .map((p) => {
      const x = (p.s[0] / section.chord) * chord,
        z = (p.s[1] / section.chord) * chord
      return {
        x: x * Math.cos(al) + z * Math.sin(al),
        z: -x * Math.sin(al) + z * Math.cos(al),
        i: section.surf.indexOf(p),
      }
    })
  const stations = lin(-half, half, 24)
  // An elliptic planform
  const local = (y: number) => Math.sqrt(Math.max(0, 1 - (y / half) ** 2)) * (4 / Math.PI)
  const skin: Vec3[][] = stations.map((y) => profile.map((p): Vec3 => [p.x * local(y), y, p.z * local(y)]))
  // Trailing vortices: helices from near the tips, turning faster for more lift
  const tip = (side: number): Vec3[] =>
    lin(0, 5, 160).map((x): Vec3 => {
      const grow = 0.12 + 0.08 * x
      const a = side * Math.sign(w.CL) * (x * 6 - (clock.t * Math.PI) / 2)
      return [x + 0.3, side * (half * 0.82) + grow * Math.cos(a), grow * Math.sin(a) - w.downwash * x * 2]
    })

  return (
    <Lab
      title="A finite wing with its bound and trailing vortices"
      sub="elliptic wing; the lift comes with a vortex along the span that leaves at the tips"
      cam={{ dist: 14, az: -48, el: 26, target: [1, 0, 0] }}
      grid={false}
      readout={`C_{L,section}=${fmt(section.CL)}\\quad C_L=C_{L,section}\\dfrac{AR}{AR+2}=${fmt(w.CL)}\\quad C_{D,i}=\\dfrac{C_L^2}{\\pi AR}=${fmt(w.CDi, 4)}\\quad \\epsilon=\\dfrac{C_L}{\\pi AR}=${fmt((w.downwash * 180) / Math.PI)}^\\circ`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="al"
            label="\alpha"
            name="angle of attack"
            def="Angle between the chord and the stream. The theory holds until the flow separates, near 15°."
            min={-6}
            max={15}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="AR"
            label="AR"
            name="aspect ratio"
            def="Span squared divided by wing area. Gliders have long thin wings with a large value."
            min={3}
            max={12}
            step={1}
          />
          <Note>
            The white line is the bound vortex; the coloured spirals are the trailing vortices. They push the
            air behind the wing downwards, which tilts the lift back: that is induced drag.
          </Note>
        </>
      }
    >
      <GridSurface rows={skin} color={(_, i) => cssColor((2 - section.cp[profile[i].i]) / 5)} />
      <Path points={stations.map((y): Vec3 => [0, y, 0.25])} width={4} />
      <Path points={tip(1)} color="#ffb347" width={2} />
      <Path points={tip(-1)} color="#7fe0ff" width={2} />
      <Vector at={[0, 0, 0.4]} v={[0, 0, w.CL * 1.6]} color="#3ddc84" th={0.05} />
      <Vector at={[0.3, 0, 0.4]} v={[w.CDi * 8, 0, 0]} color="#ff5560" th={0.04} />
      <Vector at={[-3.2, 0, 0]} v={[1.4, 0, 0]} color="#ffb347" th={0.04} />
      <Label position={[-3.2, 0, 0.35]}>stream</Label>
      <Label position={[0, 0, 0.6 + Math.max(0, w.CL) * 1.6]}>lift</Label>
      <Label position={[0, -half - 0.3, 0.3]}>bound vortex</Label>
      <Label position={[4.6, half * 0.82, 0.7]}>trailing vortex</Label>
    </Lab>
  )
}
