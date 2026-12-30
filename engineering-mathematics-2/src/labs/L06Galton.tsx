import { useMemo } from 'react'
import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Box, Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { bins, galton } from '../lib/probability'

const WIDTH = 6 // scene width of the board
const TALL = 2.4 // scene height of the pins
const BAR = 6 // scene height of a bin that holds every ball

export default function L06Galton() {
  const [v, set] = useVals({ rows: 10, p: 0.5, balls: 500 })
  const clock = useClock(8)
  const paths = useMemo(() => galton(v.rows, v.p, v.balls), [v.rows, v.p, v.balls])
  // The balls fall one after another; all have landed just before the clock starts again
  const landed = Math.min(v.balls, Math.floor((clock.t / 7) * v.balls))
  const count = bins(paths.slice(0, landed), v.rows)
  const step = WIDTH / (v.rows + 1)
  const at = (k: number, row: number): Vec3 => [(k - row / 2) * step, 0, TALL - (TALL * row) / v.rows]
  const mean = v.rows * v.p,
    sd = Math.sqrt(v.rows * v.p * (1 - v.p))
  const normal = lin(0, v.rows, 120).map((k): Vec3 => {
    const density = Math.exp(-((k - mean) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI))
    return [(k - v.rows / 2) * step, -0.2, -BAR * 0.5 + BAR * density * 0.999]
  })
  const falling = paths[Math.min(landed, v.balls - 1)]
  const trail: Vec3[] = [at(0, 0)]
  falling.reduce((k, right, i) => {
    trail.push(at(k + right, i + 1))
    return k + right
  }, 0)
  const average = landed ? count.reduce((sum, c, k) => sum + c * k, 0) / landed : 0
  return (
    <Lab
      title="Galton board"
      sub="each ball adds up many small steps"
      grid={false}
      cam={{ az: -90, el: 4, dist: 10, target: [0, 0, 0] }}
      readout={`\\text{balls}=${landed}\\quad \\bar K=${fmt(average)}\\quad np=${fmt(mean)}\\quad \\sqrt{np(1-p)}=${fmt(sd)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="rows"
            label="n"
            name="rows of pins"
            def="The number of steps each ball takes."
            min={2}
            max={14}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="p"
            label="p"
            name="probability of a step to the right"
            def="At a half the board is level. Other values tilt it."
            min={0.1}
            max={0.9}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="balls"
            label="N"
            name="number of balls"
            def="More balls bring the bars closer to the probabilities."
            min={50}
            max={3000}
            step={50}
          />
          <ClockControls clock={clock} />
          <Note>
            Blue bars: the share of the balls in each bin. White curve: the normal density with the same mean
            and spread.
          </Note>
        </>
      }
    >
      {Array.from({ length: v.rows }, (_, row) =>
        Array.from({ length: row + 1 }, (_, k) => (
          <Pt key={`${row}-${k}`} p={at(k, row)} r={0.035} color="#8ea2c8" />
        )),
      )}
      {count.map((c, k) => {
        const height = Math.max(0.01, (BAR * c) / Math.max(landed, 1))
        return (
          <Box
            key={k}
            size={[step * 0.8, 0.25, height]}
            position={[(k - v.rows / 2) * step, 0, -BAR * 0.5 + height / 2]}
            color="#5b8cff"
          />
        )
      })}
      <Path points={normal} width={3} />
      <Path points={trail} color="#ffd166" width={2} />
      <Pt p={trail[trail.length - 1]} r={0.08} color="#ffd166" />
      <Label position={[0, 0, -BAR * 0.5 - 0.25]}>number of steps to the right</Label>
    </Lab>
  )
}
