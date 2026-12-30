import { useState } from 'react'
import { Slider } from '../../../components/Controls'
import { Lab } from '../../../components/Lab'
import { Body, type Solid } from '../../parts/Body'

const solids: Solid[] = [
  { shape: 'tube', rIn: 0.9, rOut: 1.1, length: 2, color: '#7ea3ff', away: [0, 0, 0] },
  { shape: 'tube', rIn: 0.25, rOut: 0.6, length: 1.6, color: '#f0b429', away: [0, 0, 1] },
  { shape: 'ball', r: 0.2, color: '#e5484d', away: [0, 0, 2] },
  { shape: 'box', size: [2.6, 2.6, 0.15], color: '#3ddc84', at: [0, 0, -1.1], away: [0, 0, -1] },
]

export default function BodyExample() {
  const [cut, setCut] = useState(90),
    [explode, setExplode] = useState(0)
  return (
    <Lab
      title="Body: a bearing housing, cut open and taken apart"
      cam={{ target: [0, 0, 0] }}
      controls={
        <>
          <Slider
            label="\\alpha"
            name="cut-away angle"
            def="The wedge that is taken out to show the inside."
            value={cut}
            min={0}
            max={270}
            step={15}
            onChange={setCut}
          />
          <Slider
            label="e"
            name="exploded view"
            def="How far the pieces are moved apart."
            value={explode}
            min={0}
            max={1.5}
            step={0.1}
            unit=" m"
            onChange={setExplode}
          />
        </>
      }
    >
      <Body solids={solids} cut={cut} explode={explode} />
    </Lab>
  )
}
