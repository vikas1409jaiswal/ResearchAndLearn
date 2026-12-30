import { useState } from 'react'
import { Slider } from '../../../components/Controls'
import { Lab } from '../../../components/Lab'
import { Cells } from '../../parts/Cells'

export default function CellsExample() {
  const [address, setAddress] = useState(5)
  return (
    <Lab
      title="Cells: sixteen words of memory"
      cam={{ az: -75, el: 20, target: [0, 0, 0] }}
      controls={
        <Slider
          label="a"
          name="address"
          def="The word that is read. It stands out from the others."
          value={address}
          min={0}
          max={15}
          step={1}
          unit=""
          onChange={setAddress}
        />
      }
    >
      <Cells
        columns={4}
        cells={Array.from({ length: 16 }, (_, i) => ({ label: String(i), marked: i === address }))}
      />
    </Lab>
  )
}
