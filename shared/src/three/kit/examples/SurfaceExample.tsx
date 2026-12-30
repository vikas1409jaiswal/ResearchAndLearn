import { useState } from 'react'
import { Slider } from '../../../components/Controls'
import { Lab } from '../../../components/Lab'
import { Surface } from '../../parts/Surface'
import { Legend } from '../../parts/text'

export default function SurfaceExample() {
  const [at, setAt] = useState(0)
  const saddle = (x: number, y: number) => (x * x - y * y) / 4
  return (
    <Lab
      title="Surface: a saddle"
      overlay={<Legend title="height" min={-1} max={1} unit="m" />}
      controls={
        <Slider
          label="x_0"
          name="cutting plane"
          def="Where the vertical plane cuts the surface."
          value={at}
          min={-2}
          max={2}
          step={0.1}
          unit=" m"
          onChange={setAt}
        />
      }
    >
      <Surface f={saddle} x={[-2, 2]} y={[-2, 2]} cut={{ axis: 'x', at }} />
    </Lab>
  )
}
