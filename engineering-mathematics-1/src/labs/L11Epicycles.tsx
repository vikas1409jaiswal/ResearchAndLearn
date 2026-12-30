import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { epicycles, harmonics, partialSum, powerShare, type Wave } from '../lib/fourier'

const PERIOD = 2 * Math.PI
const SHIFT = -1.6 // where the circles stand
const DEPTH = 0.45 // the trace leans away, so that a view from the side still shows it
const LONG = 0.9 // scene length of one radian of time

export default function L11Epicycles() {
  const [v, set] = useVals({ wave: 'square' as Wave, terms: 3 })
  const clock = useClock(PERIOD)
  const t = clock.t
  const centres = epicycles(v.wave, v.terms, t)
  const tip = centres[centres.length - 1]
  const point = ([x, y]: [number, number]): Vec3 => [SHIFT + x, 0, y]
  // Time runs away from the circles: the newest value is nearest to them
  const trace = lin(0, 2.9, 240).map((back): Vec3 => [
    back,
    DEPTH * back,
    partialSum(v.wave, v.terms, t - back / LONG),
  ])
  return (
    <Lab
      title="Epicycles: a Fourier series drawn in time"
      sub="each circle is one term; the height of the tip is the sum"
      grid={false}
      cam={{ az: -90, el: 6, dist: 9.5, target: [0, 0, 0] }}
      readout={`t=${fmt(t)}\\quad S(t)=${fmt(partialSum(v.wave, v.terms, t))}\\quad\\text{terms }K=${v.terms}\\quad\\text{share of power}=${fmt(100 * powerShare(v.wave, v.terms), 1)}\\%`}
      controls={
        <>
          <Choice
            label="Wave"
            value={v.wave}
            options={[
              ['square', 'square wave'],
              ['sawtooth', 'sawtooth wave'],
              ['triangle', 'triangle wave'],
            ]}
            onChange={(w) => set('wave', w)}
          />
          <Sl
            v={v}
            set={set}
            k="terms"
            label="K"
            name="number of terms"
            def="How many non-zero terms of the series are kept: one circle each."
            min={1}
            max={15}
            step={1}
          />
          <ClockControls clock={clock} />
          <Note>
            The white rings are the circles, each riding on the one before. The yellow curve is the sum over
            the past, running to the right.
          </Note>
        </>
      }
    >
      {harmonics(v.wave, v.terms).map(([n, b], i) => (
        <Path
          key={n}
          points={lin(0, PERIOD, 48).map((a) =>
            point([centres[i][0] + Math.abs(b) * Math.cos(a), centres[i][1] + Math.abs(b) * Math.sin(a)]),
          )}
          color="#8ea2c8"
          width={1}
        />
      ))}
      <Path points={centres.map(point)} width={2} />
      <Pt p={point(tip)} r={0.07} color="#ffd166" />
      <Path points={[point(tip), trace[0]]} color="#ff5560" width={1.5} />
      <Path points={trace} color="#ffd166" width={3} />
      <Path
        points={[
          [0, 0, 0],
          [3, 3 * DEPTH, 0],
        ]}
        color="#8ea2c8"
        width={1}
      />
      <Label position={[2.6, 2.6 * DEPTH, -0.35]}>time →</Label>
    </Lab>
  )
}
