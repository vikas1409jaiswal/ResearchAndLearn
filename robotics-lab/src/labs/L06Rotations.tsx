import { Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Frame } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, R3tex, mul, rot } from '../lib/math'

export default function L06Rotations() {
  const [v, set] = useVals({ a: 90, b: 90 })
  const Rx = rot('x', v.a * D2R),
    Ry = rot('y', v.b * D2R)
  const Rf = mul(Ry, Rx),
    Rl = mul(Rx, Ry)
  const cube = (T: number[], x: number, c: string) => (
    <group position={[x, 0, 0]}>
      <Axes len={1.1} labels={false} />
      <Box size={[0.9, 0.6, 0.3]} color="#888888" opacity={0.15} />
      <Frame T={T}>
        <Axes len={1.1} labels={false} />
        <Box size={[0.9, 0.6, 0.3]} color={c} opacity={0.8} />
      </Frame>
    </group>
  )
  return (
    <Lab
      title="Rotation order matters"
      sub="left: fixed axes · right: local axes"
      cam={{ dist: 9, az: -65, el: 22, target: [0, 0, 0.3] }}
      readout={`\\underbrace{R_y(b)R_x(a)}_{\\text{fixed axes}}=${R3tex(Rf)}\\quad\\ne\\quad\\underbrace{R_x(a)R_y(b)}_{\\text{local axes}}=${R3tex(Rl)}`}
      controls={
        <>
          <Slider
            label="a\ (\text{first, about } \hat x)"
            value={v.a}
            min={-180}
            max={180}
            onChange={(x) => set('a', x)}
          />
          <Slider
            label="b\ (\text{second, about } \hat y)"
            value={v.b}
            min={-180}
            max={180}
            onChange={(x) => set('b', x)}
          />
          <Note>
            Both cubes do: <b>first rotate by a about x, then by b about y</b>. Left uses the fixed y axis;
            right uses the cube's own (already rotated) y axis.
          </Note>
        </>
      }
    >
      {cube(Rf, -1.8, '#f0b429')}
      {cube(Rl, 1.8, '#6fb1ff')}
    </Lab>
  )
}
