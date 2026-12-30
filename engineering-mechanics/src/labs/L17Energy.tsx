import { useMemo } from 'react'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import { type Vec3 } from '@shared/three/math/vec'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { beadEnergy, beadReach, beadStart, beadStep, well } from '../lib/particle'

const G = 9.81
const H = 0.005
const DURATION = 12

export default function L17Energy() {
  const [v, set] = useVals({ d: 0.6, x0: 2.2, y0: 0.8, u: 0 })
  const path = useMemo(() => {
    const out = [beadStart(v.x0, v.y0, v.u, v.d)]
    for (let i = 1; i <= DURATION / H; i++) out.push(beadStep(out[i - 1], v.d, G, H))
    return out
  }, [v.d, v.x0, v.y0, v.u])
  // The surface is drawn as far as the bead can go, and built again only when that changes
  const [reachX, reachY] = beadReach(beadEnergy(path[0], v.d, G).total, v.d, G)
  const halfX = Math.max(2.4, reachX + 0.1),
    halfY = Math.max(1.5, reachY + 0.1)
  const surface = useMemo(
    () => <Surface f={(x, y) => well(x, y, v.d)} x={[-halfX, halfX]} y={[-halfY, halfY]} n={40} />,
    [v.d, halfX, halfY],
  )
  const clock = useClock(DURATION)
  const s = path[Math.min(path.length - 1, Math.round(clock.t / H))]
  const E = beadEnergy(s, v.d, G)
  const on = ([x, y]: number[]): Vec3 => [x, y, well(x, y, v.d) + 0.08]
  const trail = path
    .slice(0, Math.max(2, Math.round(clock.t / H) + 1))
    .filter((_, i) => i % 10 === 0)
    .map(on)
  return (
    <Lab
      title="A bead sliding on a surface of potential energy"
      sub="kinetic and potential energy trade places; their sum does not change"
      cam={{ az: -70, el: 35, dist: 10, target: [0, 0, 0.6] }}
      readout={`\\text{kinetic}=${fmt(E.kinetic)}\\quad \\text{potential}=${fmt(E.potential)}\\quad \\text{total}=${fmt(E.total)}\\ \\text{J/kg}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="d"
            label="h_0"
            name="height of the hump"
            def="The middle stands this much above the two valley floors."
            min={0.1}
            max={1}
            step={0.05}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="x0"
            label="x_0"
            name="start, x"
            def="Where the bead is let go. Higher up means more energy."
            min={-2.4}
            max={2.4}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="y0"
            label="y_0"
            name="start, y"
            def="Off the centre line the bead also swings sideways."
            min={-1.2}
            max={1.2}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="u"
            label="u_0"
            name="starting speed"
            def="Along the surface, towards +x if positive. Zero means released from rest."
            min={-3}
            max={3}
            step={0.2}
            unit=" m/s"
          />
          <ClockControls clock={clock} />
          <Note>Can it cross the hump? Only if its total energy exceeds g times the hump height.</Note>
        </>
      }
    >
      {surface}
      {trail.length > 1 && <Path points={trail} color="#ff5560" width={2} />}
      <Pt p={on(s)} r={0.14} />
      <Label position={[0, 0, v.d + 0.5]}>hump</Label>
      <Label position={[-1.5, -2.3, 0]}>valley</Label>
      <Label position={[1.5, -2.3, 0]}>valley</Label>
    </Lab>
  )
}
