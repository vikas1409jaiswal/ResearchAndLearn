import { useMemo } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Box, Path, Seg } from '@shared/three/parts/basic'
import { scale, type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { boxInertia, eulerStep, rotate, spinInvariants } from '../lib/rigid'
import { Vector } from './Vector'

const SIDES: Vec3 = [3, 2, 0.8]
const H = 0.005
const DURATION = 20

export default function L20Spin() {
  const [v, set] = useVals({ axis: '2' as '1' | '2' | '3', w: 4, d: 0.1 })
  const I = boxInertia(12, SIDES)
  const history = useMemo(() => {
    const start = [0, 1, 2].map((i) => (i === Number(v.axis) - 1 ? v.w : v.d))
    const out = [[...start, 1, 0, 0, 0]]
    for (let i = 1; i <= DURATION / H; i++) out.push(eulerStep(out[i - 1], boxInertia(12, SIDES), H))
    return out
  }, [v.axis, v.w, v.d])
  const clock = useClock(DURATION)
  const index = Math.min(history.length - 1, Math.round(clock.t / H))
  const s = history[index]
  const q = s.slice(3)
  const omega = rotate([s[0], s[1], s[2]], q)
  const momentum = rotate([I[0] * s[0], I[1] * s[1], I[2] * s[2]], q)
  const axisEnd = (state: number[]) => {
    const e: Vec3 = [0, 0, 0]
    e[Number(v.axis) - 1] = 2.4
    return rotate(e, state.slice(3))
  }
  const trail = history
    .slice(0, index + 1)
    .filter((_, i) => i % 10 === 0)
    .map(axisEnd)
  const now = spinInvariants(s, I)
  return (
    <Lab
      title="A box spinning freely"
      sub="stable about the longest and shortest axes, not about the middle one"
      cam={{ az: -55, el: 25, dist: 11 }}
      readout={`\\omega_{body}=(${[s[0], s[1], s[2]].map((x) => fmt(x)).join(',\\ ')})\\ \\text{rad/s}\\quad E=${fmt(now.energy, 1)}\\ \\text{J}\\quad |H|=${fmt(now.momentum, 1)}`}
      controls={
        <>
          <Choice
            label="Spin mainly about"
            value={v.axis}
            options={[
              ['1', 'the long axis (least inertia)'],
              ['2', 'the middle axis'],
              ['3', 'the short axis (most inertia)'],
            ]}
            onChange={(a) => set('axis', a)}
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label="\omega_0"
            name="starting spin"
            def="Angular velocity about the chosen axis."
            min={1}
            max={8}
            step={0.5}
            unit=" rad/s"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="\varepsilon"
            name="disturbance"
            def="Small spin given about each of the other two axes."
            min={0}
            max={0.5}
            step={0.01}
            unit=" rad/s"
          />
          <ClockControls clock={clock} />
          <Note>
            Yellow: angular momentum, fixed in space. Green: angular velocity. Red: trace of the chosen body
            axis.
          </Note>
        </>
      }
    >
      <group quaternion={[q[1], q[2], q[3], q[0]]}>
        <Box size={SIDES} position={[0, 0, 0]} color="#5b8cff" opacity={0.55} />
        <Seg a={[-2.4, 0, 0]} b={[2.4, 0, 0]} r={0.02} color={v.axis === '1' ? '#ff5560' : '#8ea2c8'} />
        <Seg a={[0, -2.4, 0]} b={[0, 2.4, 0]} r={0.02} color={v.axis === '2' ? '#ff5560' : '#8ea2c8'} />
        <Seg a={[0, 0, -2.4]} b={[0, 0, 2.4]} r={0.02} color={v.axis === '3' ? '#ff5560' : '#8ea2c8'} />
      </group>
      {trail.length > 1 && <Path points={trail} color="#ff5560" />}
      <Vector at={[0, 0, 0]} v={scale(momentum, 3 / now.momentum)} color="#ffd166" label="H" />
      <Vector at={[0, 0, 0]} v={omega} color="#3ddc84" per={2.5 / v.w} label="ω" />
    </Lab>
  )
}
