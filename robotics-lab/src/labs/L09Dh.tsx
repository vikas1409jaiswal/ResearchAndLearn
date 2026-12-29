import { Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { arcPoints, Axes, Frame, Path, Seg } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, T4tex, col, dh, inv, mul, mulN, pos, rot, transAx, pt, type Vec3 } from '../lib/math'

export default function L09Dh() {
  const [v, set] = useVals({ th: 40, d: 0.5, a: 1, al: 60 })
  const th = v.th * D2R,
    al = v.al * D2R
  const T = dh(th, v.d, v.a, al)
  const Ta = mul(rot('z', th), transAx('z', v.d))
  const o = pos(T),
    z = col(T, 2),
    oa = pos(Ta)
  const zi: [Vec3, Vec3] = [
    [o[0] - 1.5 * z[0], o[1] - 1.5 * z[1], o[2] - 1.5 * z[2]],
    [o[0] + 2 * z[0], o[1] + 2 * z[1], o[2] + 2 * z[2]],
  ]
  const alArc = Array.from({ length: 25 }, (_, i) => pt(mulN(Ta, rot('x', (al * i) / 24)), [0, 0, 0.5]))
  return (
    <Lab
      title="One DH link: frame i−1 → frame i"
      sub="yellow = d along z, cyan = a along x"
      cam={{ dist: 5.5, az: -45, el: 22, target: [0.4, 0.4, 0.6] }}
      readout={`{}^{i-1}_{i}T=${T4tex(T)}\\qquad {}^{i}_{i-1}T=${T4tex(inv(T))}`}
      controls={
        <>
          <Slider label="\theta_i" value={v.th} min={-180} max={180} onChange={(x) => set('th', x)} />
          <Slider
            label="d_i"
            value={v.d}
            min={-1}
            max={2}
            step={0.05}
            unit=""
            onChange={(x) => set('d', x)}
          />
          <Slider
            label="a_i"
            value={v.a}
            min={-1}
            max={2}
            step={0.05}
            unit=""
            onChange={(x) => set('a', x)}
          />
          <Slider label="\alpha_i" value={v.al} min={-180} max={180} onChange={(x) => set('al', x)} />
        </>
      }
    >
      <Axes len={1} sub="i-1" th={0.018} />
      <Frame T={T}>
        <Axes len={1} sub="i" th={0.018} />
      </Frame>
      <Path
        points={[
          [0, 0, -1.2],
          [0, 0, 3],
        ]}
        color="#5b8cff"
        dashed
      />
      <Path points={zi} color="#5b8cff" dashed />
      <Seg a={[0, 0, 0]} b={oa} r={0.03} color="#ffe066" />
      <Seg a={oa} b={o} r={0.03} color="#4de3e3" />
      <Path points={arcPoints(0.45, 0, th).map(([x, y]) => [x, y, v.d] as Vec3)} color="#ffffff" />
      <Path points={alArc} color="#ff9f43" />
    </Lab>
  )
}
