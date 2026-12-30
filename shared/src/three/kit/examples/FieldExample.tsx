import { useState } from 'react'
import { Slider } from '../../../components/Controls'
import { Lab } from '../../../components/Lab'
import { onSphere, type Field } from '../../math/field.ts'
import { gridLayout } from '../../math/layout.ts'
import { Pt } from '../../parts/basic'
import { FieldLines, VectorField } from '../../parts/fields'

export default function FieldExample() {
  const [q, setQ] = useState(1)
  // A positive charge on the left and a charge of size q on the right, of the other sign
  const field: Field = ([x, y, z]) => {
    const a = Math.hypot(x + 1, y, z) ** 3,
      b = Math.hypot(x - 1, y, z) ** 3
    return [(x + 1) / a - (q * (x - 1)) / b, y / a - (q * y) / b, z / a - (q * z) / b]
  }
  const near = (p: [number, number, number]) => Math.hypot(p[0] - 1, p[1], p[2]) > 0.2 && Math.hypot(...p) < 4
  return (
    <Lab
      title="VectorField and FieldLines: two charges"
      cam={{ az: -90, el: 8, target: [0, 0, 0], dist: 8 }}
      controls={
        <Slider
          label="q"
          name="second charge"
          def="Size of the negative charge, as a multiple of the positive one."
          value={q}
          min={0}
          max={2}
          step={0.1}
          unit=""
          onChange={setQ}
        />
      }
    >
      <Pt p={[-1, 0, 0]} r={0.15} color="#ff5560" />
      <Pt p={[1, 0, 0]} r={0.15} color="#5b8cff" />
      <FieldLines field={field} seeds={onSphere(24, 0.2, [-1, 0, 0])} steps={120} inside={near} />
      <VectorField field={field} at={gridLayout(4, 6, 0.9)} size={0.45} />
    </Lab>
  )
}
