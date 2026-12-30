import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Path } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import { Label } from '@shared/three/parts/text'
import { useClock } from '@shared/three/useClock'
import { fmt, useVals } from '@shared/vals'
import { displacement, frequency } from '../lib/membrane'

const SIDE = 4 // scene units
const HEIGHT = 0.7

export default function L12Membrane() {
  const [v, set] = useVals({ m: 2, n: 1, mix: 0, c: 80, L: 0.4 })
  // The motion is far too fast to watch: it is shown slowed to one period in two seconds for mode (1,1)
  const f = frequency(v.m, v.n, v.c, v.L)
  const shown = (0.5 * f) / frequency(1, 1, v.c, v.L)
  // The clock wraps after a whole number of periods, so the swing does not jump
  const clock = useClock(Math.max(1, Math.round(8 * shown)) / shown)
  const swing = Math.cos(2 * Math.PI * shown * clock.t)
  const height = (x: number, y: number) =>
    HEIGHT *
    swing *
    displacement({ m: v.m, n: v.n, mix: v.mix, c: v.c, L: SIDE }, x + SIDE / 2, y + SIDE / 2, 0)
  const half = SIDE / 2
  return (
    <Lab
      title="A vibrating square membrane"
      sub="normal modes, shown in slow motion"
      cam={{ az: -55, el: 32, dist: 9, target: [0, 0, 0] }}
      readout={`f_{${v.m}${v.n}}=\\dfrac{c}{2L}\\sqrt{m^2+n^2}=${fmt(f, 1)}\\ \\text{Hz}\\qquad \\dfrac{f_{mn}}{f_{11}}=${fmt(f / frequency(1, 1, v.c, v.L), 3)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m"
            label="m"
            name="half-waves along x"
            def="How many humps fit across the membrane in the x direction."
            min={1}
            max={5}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="n"
            name="half-waves along y"
            def="How many humps fit across the membrane in the y direction."
            min={1}
            max={5}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="mix"
            label="\lambda"
            name="share of the swapped mode"
            def="How much of the mode with m and n exchanged is added. Both have the same frequency, so the sum is again a mode."
            min={0}
            max={1}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="c"
            name="wave speed"
            def="Set by the tension and the mass per area of the membrane."
            min={20}
            max={200}
            step={5}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="side length"
            def="Side of the square. A larger membrane sounds lower."
            min={0.1}
            max={1}
            step={0.05}
            unit=" m"
          />
          <ClockControls clock={clock} />
          <Note>The edge is held still. Heights are exaggerated, and the colour follows the height.</Note>
        </>
      }
    >
      <Surface f={height} x={[-half, half]} y={[-half, half]} n={40} levels={0} />
      <Path
        points={[
          [-half, -half, 0],
          [half, -half, 0],
          [half, half, 0],
          [-half, half, 0],
          [-half, -half, 0],
        ]}
        width={3}
      />
      <Label position={[half + 0.3, -half, 0]}>x</Label>
      <Label position={[-half, half + 0.3, 0]}>y</Label>
    </Lab>
  )
}
