import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { Slider } from '../../../components/Controls'
import { Lab } from '../../../components/Lab'
import { Section } from '../../parts/Section'
import { useDispose } from '../../useDispose.ts'

export default function SectionExample() {
  const [at, setAt] = useState(0.3)
  const ring = useMemo(() => new THREE.TorusGeometry(1.3, 0.45, 24, 64), [])
  useDispose(ring)
  return (
    <Lab
      title="Section: a ring cut by a plane"
      cam={{ target: [0, 0, 0], el: 40 }}
      controls={
        <Slider
          label="y_0"
          name="cutting plane"
          def="Position of the plane. What lies beyond it is left out."
          value={at}
          min={-1.8}
          max={1.8}
          step={0.1}
          unit=" m"
          onChange={setAt}
        />
      }
    >
      <Section geometry={ring} axis="y" at={at} size={4} />
    </Lab>
  )
}
