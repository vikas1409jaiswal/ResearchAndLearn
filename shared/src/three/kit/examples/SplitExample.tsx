import { useState } from 'react'
import { Slider } from '../../../components/Controls'
import { LabSplit } from '../../../components/Lab'
import { C, plotBox } from '../../../draw.ts'
import { lin } from '../../../vals.ts'
import { Path, Pt } from '../../parts/basic'
import { Dimension } from '../../parts/text'

export default function SplitExample() {
  const [angle, setAngle] = useState(40)
  const a = (angle * Math.PI) / 180
  const xs = lin(0, 360, 90)
  return (
    <LabSplit
      title="LabSplit and Dimension: a turning radius and its height"
      cam={{ az: -90, el: 5, target: [0, 0, 0] }}
      draw={(g, w, h) => {
        plotBox(
          g,
          { x: 55, y: 30, w: w - 75, h: h - 80 },
          [
            { x: xs, y: xs.map((x) => 2 * Math.sin((x * Math.PI) / 180)), color: C.orange },
            { x: [angle, angle], y: [-2, 2], color: C.axis, dash: [4, 4] },
          ],
          { xr: [0, 360], yr: [-2, 2], xlabel: 'angle (°)', ylabel: 'height (m)' },
        )
      }}
      controls={
        <Slider
          label="\\theta"
          name="angle"
          def="Angle of the radius above the horizontal."
          value={angle}
          min={0}
          max={360}
          step={5}
          onChange={setAngle}
        />
      }
    >
      <Path
        points={lin(0, 2 * Math.PI, 60).map((t) => [2 * Math.cos(t), 0, 2 * Math.sin(t)])}
        color="#8fa3c7"
      />
      <Path
        points={[
          [0, 0, 0],
          [2 * Math.cos(a), 0, 2 * Math.sin(a)],
        ]}
        color="#ffd166"
        width={3}
      />
      <Pt p={[2 * Math.cos(a), 0, 2 * Math.sin(a)]} />
      <Dimension a={[2.4, 0, 0]} b={[2.4, 0, 2 * Math.sin(a)]} text={(2 * Math.sin(a)).toFixed(2) + ' m'} />
    </LabSplit>
  )
}
