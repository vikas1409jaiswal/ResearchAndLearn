import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Frame, Path, Pt } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, R3tex, mul, pt, rpy, trans, vecTex, type Vec3 } from '../lib/math'

const Qb: Vec3 = [0.8, 0.5, 0.6] // point fixed in B

export default function L04Frames() {
  const [v, set] = useVals({ ox: 1.5, oy: 1, oz: 0.5, al: 20, be: 30, ps: 45 })
  const R = rpy(v.al * D2R, v.be * D2R, v.ps * D2R)
  const T = mul(trans(v.ox, v.oy, v.oz), R)
  const q = pt(T, Qb)
  const org: Vec3 = [v.ox, v.oy, v.oz]
  return (
    <Lab
      title="Frame B relative to the universal frame U"
      sub="drag to orbit"
      cam={{ dist: 7, target: [1, 1, 0.8] }}
      readout={`{}^U_B R=${R3tex(R)}=\\begin{bmatrix}\\vec n & \\vec s & \\vec a\\end{bmatrix},\\quad {}^U\\bar Q = {}^U_B R\\,{}^B\\bar Q + {}^U\\bar Q_{Borg} = ${vecTex(q)}`}
      controls={
        <>
          <Slider
            label="{}^U Q_{Borg,x}"
            value={v.ox}
            min={-3}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('ox', x)}
          />
          <Slider
            label="{}^U Q_{Borg,y}"
            value={v.oy}
            min={-3}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('oy', x)}
          />
          <Slider
            label="{}^U Q_{Borg,z}"
            value={v.oz}
            min={-1}
            max={3}
            step={0.1}
            unit=""
            onChange={(x) => set('oz', x)}
          />
          <Slider
            label="\alpha\ (\text{roll}, x)"
            value={v.al}
            min={-180}
            max={180}
            onChange={(x) => set('al', x)}
          />
          <Slider
            label="\beta\ (\text{pitch}, y)"
            value={v.be}
            min={-180}
            max={180}
            onChange={(x) => set('be', x)}
          />
          <Slider
            label="\psi\ (\text{yaw}, z)"
            value={v.ps}
            min={-180}
            max={180}
            onChange={(x) => set('ps', x)}
          />
          <Note>
            Q is a point fixed in B at <b>(0.8, 0.5, 0.6)</b>. The white dot is its position expressed in U.
          </Note>
          <Btn
            onClick={() => {
              set('ox', 0)
              set('oy', 0)
              set('oz', 0)
              set('al', 0)
              set('be', 0)
              set('ps', 0)
            }}
          >
            Reset
          </Btn>
        </>
      }
    >
      <Axes len={1.6} sub="U" />
      <Frame T={T}>
        <Axes len={1.2} sub="B" />
        <Box size={[0.5, 0.3, 0.2]} color="#f0b429" opacity={0.55} />
        <Pt p={Qb} r={0.07} color="#3ddc84" />
      </Frame>
      <Path points={[[0, 0, 0], org]} color="#ffcc66" dashed />
      <Path points={[org, q]} color="#3ddc84" dashed />
      <Pt p={q} r={0.05} />
    </Lab>
  )
}
