import { Btn, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { arcPoints, Axes, Frame, Path, Pt } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, T4tex, mulN, pos, pt, rot, trans, type Vec3 } from '../lib/math'

export default function L07CylSph() {
  const [v, set] = useVals({ mode: 'cyl', r: 2, th: 50, z: 1.2, al: 55, be: 40 })
  const cyl = v.mode === 'cyl'
  const th = v.th * D2R,
    al = v.al * D2R,
    be = v.be * D2R
  const T = cyl
    ? mulN(trans(0, 0, v.z), rot('z', th), trans(v.r, 0, 0))
    : mulN(rot('z', be), rot('y', al), trans(0, 0, v.r))
  const p = pos(T)
  const path: Vec3[] = cyl ? [[0, 0, 0], [0, 0, v.z], p] : [[0, 0, 0], p]
  const arcA: Vec3[] = cyl
    ? arcPoints(0.8, 0, th).map(([x, y]) => [x, y, v.z])
    : Array.from({ length: 31 }, (_, i) => pt(mulN(rot('z', be), rot('y', (al * i) / 30)), [0, 0, 0.9]))
  const arcB = cyl ? [] : arcPoints(0.8, 0, be)
  const tex = cyl
    ? `T=Trans(\\hat z,z)\\,Rot(\\hat z,\\theta)\\,Trans(\\hat x,r)=${T4tex(T)}`
    : `T=Rot(\\hat z,\\beta)\\,Rot(\\hat y,\\alpha)\\,Trans(\\hat z,r)=${T4tex(T)}`
  return (
    <Lab
      title="Build a position from operators"
      cam={{ dist: 8, az: -45, el: 25, target: [0.6, 0.6, 1] }}
      readout={tex}
      controls={
        <>
          <Btn on={cyl} onClick={() => set('mode', 'cyl')}>
            Cylindrical
          </Btn>
          <Btn on={!cyl} onClick={() => set('mode', 'sph')}>
            Spherical
          </Btn>
          {cyl ? (
            <>
              <Slider
                label="r"
                value={v.r}
                min={0}
                max={3}
                step={0.1}
                unit=""
                onChange={(x) => set('r', x)}
              />
              <Slider label="\theta" value={v.th} min={-180} max={180} onChange={(x) => set('th', x)} />
              <Slider
                label="z"
                value={v.z}
                min={0}
                max={3}
                step={0.1}
                unit=""
                onChange={(x) => set('z', x)}
              />
            </>
          ) : (
            <>
              <Slider
                label="r"
                value={v.r}
                min={0.1}
                max={3.5}
                step={0.1}
                unit=""
                onChange={(x) => set('r', x)}
              />
              <Slider
                label="\alpha\ (\text{polar, from } z)"
                value={v.al}
                min={0}
                max={180}
                onChange={(x) => set('al', x)}
              />
              <Slider
                label="\beta\ (\text{azimuth})"
                value={v.be}
                min={-180}
                max={180}
                onChange={(x) => set('be', x)}
              />
            </>
          )}
        </>
      }
    >
      <Axes len={2} sub="U" />
      <Frame T={T}>
        <Axes len={0.9} sub="h" />
      </Frame>
      <Pt p={p} r={0.09} />
      <Path points={path} color="#ffcc66" dashed />
      <Path points={arcA} color="#3ddc84" />
      <Path points={arcB} color="#5b8cff" />
      <Path points={[p, [p[0], p[1], 0]]} color="#888888" dashed />
    </Lab>
  )
}
