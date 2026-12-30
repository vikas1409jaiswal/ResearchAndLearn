import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { Slider } from '../../../components/Controls'
import { Lab } from '../../../components/Lab'
import { Deformed } from '../../parts/Deformed'
import { useDispose } from '../../useDispose.ts'

export default function DeformedExample() {
  const [factor, setFactor] = useState(5)
  const plate = useMemo(() => new THREE.BoxGeometry(4, 2, 0.15, 40, 20, 1), [])
  useDispose(plate)
  // The first bending mode of a plate that is held on all four edges, with an amplitude of 0.1 m
  const mode = ([x, y]: [number, number, number]): [number, number, number] => [
    0,
    0,
    0.1 * Math.cos((Math.PI * x) / 4) * Math.cos((Math.PI * y) / 2),
  ]
  return (
    <Lab
      title="Deformed: a vibrating plate"
      cam={{ target: [0, 0, 0] }}
      controls={
        <Slider
          label="m"
          name="magnification"
          def="The displacement is drawn this many times larger than it is."
          value={factor}
          min={0}
          max={10}
          step={1}
          unit=" ×"
          onChange={setFactor}
        />
      }
    >
      <Deformed geometry={plate} displacement={mode} factor={factor} />
    </Lab>
  )
}
