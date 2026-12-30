import { useMemo } from 'react'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Arrow, Box, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { distribution, transition, visits, walk } from '../lib/markov'

const STEPS = 200
const PLACES: Vec3[] = [90, 210, 330].map((deg) => {
  const a = (deg * Math.PI) / 180
  return [2 * Math.cos(a), 2 * Math.sin(a), 0]
})
const COLORS = ['#ff5560', '#3ddc84', '#5b8cff']
const HEIGHT = 2.5 // scene height of probability 1

export default function L08Chain() {
  const [v, set] = useVals({ stay: 0.4, forward: 0.8 })
  const clock = useClock(40)
  const P = transition(v.stay, v.forward)
  const path = useMemo(() => walk(transition(v.stay, v.forward), STEPS), [v.stay, v.forward])
  const k = Math.min(STEPS, Math.floor((clock.t / clock.duration) * STEPS))
  const share = visits(path, k)
  const exact = distribution([1, 0, 0], P, k)
  const here = PLACES[path[k]]
  return (
    <Lab
      title="A walk on a three-state Markov chain"
      sub="the next state depends only on the present one"
      cam={{ az: -90, el: 30, dist: 10, target: [0, 0, 0.7] }}
      readout={`k=${k}\\quad \\pi_k=(${exact.map((x) => fmt(x)).join(',\\ ')})\\quad \\text{visits}=(${share.map((x) => fmt(x)).join(',\\ ')})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="stay"
            label="s"
            name="probability of staying"
            def="The chance that the walker does not move in one step."
            min={0}
            max={0.95}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="forward"
            label="q"
            name="share of moves that go anticlockwise"
            def="Of the moves, this share goes anticlockwise, the rest clockwise."
            min={0}
            max={1}
            step={0.05}
          />
          <ClockControls clock={clock} />
          <Note>
            Solid bars: the share of the steps spent in each state so far. Thin white bars: the probability of
            being there after k steps, starting from the red state.
          </Note>
        </>
      }
    >
      {PLACES.map((p, i) => (
        <group key={i}>
          <Box
            size={[0.5, 0.5, Math.max(0.01, HEIGHT * share[i])]}
            position={[p[0], p[1], Math.max(0.01, HEIGHT * share[i]) / 2]}
            color={COLORS[i]}
          />
          <Box
            size={[0.08, 0.08, Math.max(0.01, HEIGHT * exact[i])]}
            position={[p[0] + 0.45, p[1], Math.max(0.01, HEIGHT * exact[i]) / 2]}
            color="#ffffff"
          />
          <Label position={[p[0] * 1.4, p[1] * 1.4, 0]}>state {i + 1}</Label>
        </group>
      ))}
      {PLACES.map((p, i) => {
        const to = PLACES[(i + 1) % 3]
        const d: Vec3 = [to[0] - p[0], to[1] - p[1], 0]
        const length = Math.hypot(d[0], d[1])
        return (
          <group key={i} position={[p[0] + d[0] * 0.15, p[1] + d[1] * 0.15, 0]}>
            <Arrow dir={[d[0] / length, d[1] / length, 0]} len={length * 0.7} color="#8ea2c8" head={0.2} />
          </group>
        )
      })}
      <Pt p={[here[0], here[1], HEIGHT * share[path[k]] + 0.3]} r={0.18} color="#ffd166" />
    </Lab>
  )
}
