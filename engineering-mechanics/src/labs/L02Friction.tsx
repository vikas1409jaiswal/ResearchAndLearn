import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Box, Path, Pt } from '@shared/three/parts/basic'
import { type Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { incline, tipsFirst, topples } from '../lib/statics'
import { Vector } from './Vector'

const W = 100
const PER = 0.02 // scene units for 1 N

export default function L02Friction() {
  const [v, set] = useVals({ deg: 20, mu: 0.5, P: 0, b: 1, h: 0.8 })
  const a = (v.deg * Math.PI) / 180
  const s = incline(a, v.mu, W, v.P)
  // Up the slope and out of it
  const up: Vec3 = [Math.cos(a), 0, Math.sin(a)],
    out: Vec3 = [-Math.sin(a), 0, Math.cos(a)]
  const at = (u: number, n: number, y = 0): Vec3 => [u * up[0] + n * out[0], y, u * up[2] + n * out[2]]
  const centre = at(0, v.h / 2)
  const cone = lin(0, 2 * Math.PI, 49).map((t): Vec3 => {
    const r = 2 * v.mu
    return at(r * Math.cos(t), 2, r * Math.sin(t))
  })
  const contact: Vec3 = [0, 0, 0]
  // The reaction of the slope on the block: normal force and friction together
  const reaction: Vec3 = [s.N * out[0] + s.friction * up[0], 0, s.N * out[2] + s.friction * up[2]]
  const tips = tipsFirst(v.b, v.h, v.mu)
  return (
    <Lab
      title="A block on a slope and its friction cone"
      sub="it holds while the reaction stays inside the cone"
      cam={{ az: -75, el: 24, dist: 9.5, target: [0, 0, 0.9] }}
      readout={`N=${fmt(s.N, 1)}\\quad \\text{friction needed}=${fmt(s.needed, 1)}\\quad \\mu N=${fmt(s.limit, 1)}\\ \\text{N}\\quad \\text{${topples(s.friction, s.N, v.b, v.h) ? 'tips over' : s.holds ? 'holds' : 'slides'}}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="deg"
            label="\theta"
            name="slope angle"
            def="The angle of the plane to the horizontal."
            min={0}
            max={50}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label="\mu"
            name="coefficient of friction"
            def="The largest friction force divided by the normal force. The cone has half-angle arctan μ."
            min={0.05}
            max={1}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="P"
            label="P"
            name="force up the slope"
            def="Applied to the block, parallel to the plane."
            min={0}
            max={150}
            step={2}
            unit=" N"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="block width along the slope"
            def="With the height it decides whether the block tips before it slides."
            min={0.4}
            max={1.6}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label="h"
            name="block height"
            def="A tall narrow block tips first."
            min={0.4}
            max={2}
            step={0.1}
            unit=" m"
          />
          <Note>
            White ring: the friction cone. Yellow: the reaction of the slope. Red: weight. With no force P,
            this block would {tips ? 'tip before it slides' : 'slide before it tips'} as the slope is raised.
          </Note>
        </>
      }
    >
      {/* Lifted so that the lower end of the slope stays above the floor */}
      <group position={[0, 0, 3 * Math.sin(a) + 0.15]}>
        <group rotation={[0, -a, 0]}>
          <Box size={[6, 2, 0.1]} position={[0, 0, -0.06]} color="#56648a" />
          <Box size={[v.b, 0.8, v.h]} position={[0, 0, v.h / 2]} color="#5b8cff" opacity={0.45} />
        </group>
        <Path points={cone} width={2} />
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((t) => (
          <Path key={t} points={[contact, at(2 * v.mu * Math.cos(t), 2, 2 * v.mu * Math.sin(t))]} width={1} />
        ))}
        <Pt p={contact} r={0.06} />
        <Vector at={centre} v={[0, 0, -W]} color="#ff5560" per={PER} label="W" />
        <Vector at={contact} v={reaction} color="#ffd166" per={PER} label="R" />
        <Vector at={centre} v={[v.P * up[0], 0, v.P * up[2]]} color="#3ddc84" per={PER} label="P" />
      </group>
    </Lab>
  )
}
