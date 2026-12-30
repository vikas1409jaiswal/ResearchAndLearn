import { useMemo } from 'react'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt, Seg } from '@shared/three/parts/basic'
import { type Vec3 } from '@shared/three/math/vec'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { doubleEnergy, doubleStep, sphericalStep } from '../lib/rigid'

const G = 9.81
const H = 0.004
const DURATION = 20
const L = 1.5
const TOP: Vec3 = [0, 0, 3.4]

export default function L21Lagrange() {
  const [v, set] = useVals({ kind: 'double' as 'double' | 'spherical', a: 120, b: 150, th: 60, swirl: 1.5 })
  const double = v.kind === 'double'
  const history = useMemo(() => {
    const rad = Math.PI / 180
    const th = v.th * rad
    const start = double
      ? [v.a * rad, v.b * rad, 0, 0]
      : [L * Math.sin(th), 0, -L * Math.cos(th), 0, v.swirl * L * Math.sin(th), 0]
    // A second double pendulum starting a thousandth of a radian away
    const twin = [start[0] + 0.001, start[1], 0, 0]
    const out = [{ s: start, twin }]
    for (let i = 1; i <= DURATION / H; i++) {
      const last = out[i - 1]
      out.push(
        double
          ? { s: doubleStep(last.s, L, G, H), twin: doubleStep(last.twin, L, G, H) }
          : { s: sphericalStep(last.s, L, G, H), twin },
      )
    }
    return out
  }, [double, v.a, v.b, v.th, v.swirl])
  const clock = useClock(DURATION)
  const index = Math.min(history.length - 1, Math.round(clock.t / H))
  const { s, twin } = history[index]
  // Positions of the bobs, below the pivot
  const bobs = ([a, b]: number[]): [Vec3, Vec3] => {
    const one: Vec3 = [L * Math.sin(a), 0, TOP[2] - L * Math.cos(a)]
    return [one, [one[0] + L * Math.sin(b), 0, one[2] - L * Math.cos(b)]]
  }
  const bob = (state: number[]): Vec3 => [state[0], state[1], TOP[2] + state[2]]
  const trail = history
    .slice(Math.max(0, index - 1000), index + 1)
    .filter((_, i) => i % 5 === 0)
    .map((h) => (double ? bobs(h.s)[1] : bob(h.s)))
  const apart = double ? Math.hypot(bobs(s)[1][0] - bobs(twin)[1][0], bobs(s)[1][2] - bobs(twin)[1][2]) : 0
  return (
    <Lab
      title={double ? 'A double pendulum and its twin' : 'A spherical pendulum'}
      sub={
        double
          ? 'two starts a thousandth of a radian apart drift into different motions'
          : 'turning about the vertical never changes the angular momentum about it'
      }
      cam={{ az: double ? -90 : -65, el: double ? 5 : 30, dist: 11, target: [0, 0, 2] }}
      readout={
        double
          ? `E/m=${fmt(doubleEnergy(s, L, G))}\\ \\text{J/kg}\\quad \\text{twins apart }${fmt(apart, 3)}\\ \\text{m}`
          : `E/m=${fmt((s[3] ** 2 + s[4] ** 2 + s[5] ** 2) / 2 + G * s[2])}\\ \\text{J/kg}\\quad p_\\phi/m=${fmt(s[0] * s[4] - s[1] * s[3], 3)}\\ \\text{m}^2\\text{/s}`
      }
      controls={
        <>
          <Choice
            label="Pendulum"
            value={v.kind}
            options={[
              ['double', 'double pendulum'],
              ['spherical', 'spherical pendulum'],
            ]}
            onChange={(k) => set('kind', k)}
          />
          {double ? (
            <>
              <Sl
                v={v}
                set={set}
                k="a"
                label="\theta_1"
                name="upper starting angle"
                def="Measured from hanging straight down."
                min={-180}
                max={180}
                step={5}
                unit="°"
              />
              <Sl
                v={v}
                set={set}
                k="b"
                label="\theta_2"
                name="lower starting angle"
                def="Also from the vertical, not from the upper rod."
                min={-180}
                max={180}
                step={5}
                unit="°"
              />
            </>
          ) : (
            <>
              <Sl
                v={v}
                set={set}
                k="th"
                label="\theta_0"
                name="starting angle"
                def="From hanging straight down."
                min={10}
                max={120}
                step={5}
                unit="°"
              />
              <Sl
                v={v}
                set={set}
                k="swirl"
                label="\dot\phi_0"
                name="starting turning rate"
                def="Sideways push about the vertical axis."
                min={0}
                max={5}
                step={0.1}
                unit=" rad/s"
              />
            </>
          )}
          <ClockControls clock={clock} />
          <Note>Red: the path of the bob over the last four seconds.</Note>
        </>
      }
    >
      <Pt p={TOP} r={0.08} />
      <Label position={[TOP[0], TOP[1], TOP[2] + 0.3]}>pivot</Label>
      {double ? (
        <group>
          {[twin, s].map((state, i) => (
            <group key={i}>
              <Seg a={TOP} b={bobs(state)[0]} r={0.02} color={i ? '#e6e8ec' : '#56648a'} />
              <Seg a={bobs(state)[0]} b={bobs(state)[1]} r={0.02} color={i ? '#e6e8ec' : '#56648a'} />
              <Pt p={bobs(state)[0]} r={0.12} color={i ? '#5b8cff' : '#56648a'} />
              <Pt p={bobs(state)[1]} r={0.14} color={i ? '#ffd166' : '#56648a'} />
            </group>
          ))}
        </group>
      ) : (
        <group>
          <Seg a={TOP} b={bob(s)} r={0.02} color="#e6e8ec" />
          <Seg a={TOP} b={[0, 0, TOP[2] - L - 0.4]} r={0.008} color="#56648a" />
          <Pt p={bob(s)} r={0.16} color="#ffd166" />
        </group>
      )}
      {trail.length > 1 && <Path points={trail} color="#ff5560" />}
    </Lab>
  )
}
