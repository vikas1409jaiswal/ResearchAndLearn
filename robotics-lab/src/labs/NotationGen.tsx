import { useState } from 'react'
import { Choice, Slider } from '@shared/components/Controls'
import { Tex } from '@shared/components/Tex'
import { D2R, R3tex, rot, type Axis } from '../lib/math'

export default function NotationGen() {
  const [ax, setAx] = useState<Axis>('z'),
    [an, setAn] = useState(30)
  return (
    <div className="calc">
      <b>Matrix generator</b> — axis{' '}
      <Choice
        label="Rotation axis"
        value={ax}
        options={[
          ['x', 'x'],
          ['y', 'y'],
          ['z', 'z'],
        ]}
        onChange={setAx}
      />
      <Slider label="\text{angle}" value={an} min={-180} max={180} onChange={setAn} />
      <Tex display>{`Rot(\\hat ${ax},${an}^\\circ)=${R3tex(rot(ax, an * D2R))}`}</Tex>
    </div>
  )
}
