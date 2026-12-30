import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Frame } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, T4tex, mul, pt, rot, trans, vecTex } from '../lib/math'

export default function L05Transform() {
  const [v, set] = useVals({ tx: 2, ty: 0, tz: 0, th: 90, ord: 'TR' })
  const R = rot('z', v.th * D2R),
    Tr = trans(v.tx, v.ty, v.tz)
  const T = v.ord === 'TR' ? mul(Tr, R) : mul(R, Tr)
  const name = v.ord === 'TR' ? 'Trans\\cdot Rot' : 'Rot\\cdot Trans'
  return (
    <Lab
      title="Operators acting on a cube"
      sub="ghost = start, solid = after T"
      cam={{ dist: 8, target: [1, 0.5, 0.5] }}
      readout={`T=${name}=${T4tex(T)},\\qquad {}^U\\bar Q_{cube}=T\\begin{bmatrix}0.8\\\\0\\\\0\\\\1\\end{bmatrix}=${vecTex(pt(T, [0.8, 0, 0]))}`}
      controls={
        <>
          <Slider
            label="q_x"
            value={v.tx}
            min={-3}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('tx', x)}
          />
          <Slider
            label="q_y"
            value={v.ty}
            min={-3}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('ty', x)}
          />
          <Slider
            label="q_z"
            value={v.tz}
            min={-1}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('tz', x)}
          />
          <Slider
            label="\theta\ \text{about }\hat z"
            value={v.th}
            min={-180}
            max={180}
            onChange={(x) => set('th', x)}
          />
          <Choice
            label="Order of operations"
            value={v.ord as 'TR' | 'RT'}
            options={[
              ['TR', 'Rot first, then Trans   (T = Trans·Rot)'],
              ['RT', 'Trans first, then Rot   (T = Rot·Trans)'],
            ]}
            onChange={(x) => set('ord', x)}
          />
          <Note>
            The cube's centre starts at (0.8, 0, 0) in U. The small triad shows where the frame went.
          </Note>
        </>
      }
    >
      <Axes len={1.5} sub="U" />
      <Box size={[0.8, 0.5, 0.4]} color="#888888" opacity={0.2} position={[0.8, 0, 0]} />
      <Frame T={T}>
        <Box size={[0.8, 0.5, 0.4]} color="#f0b429" opacity={0.75} position={[0.8, 0, 0]} />
        <Axes len={0.6} labels={false} />
      </Frame>
    </Lab>
  )
}
