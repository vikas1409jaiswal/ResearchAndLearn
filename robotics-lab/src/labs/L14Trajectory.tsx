import { useMemo, useState } from 'react'
import { Btn, Choice, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Plot } from '@shared/components/Plot'
import { Arm, Path } from '../components/three'
import { useRaf, useVals } from '@shared/vals'
import { D2R, num, type Vec3 } from '../lib/math'
import { PRESETS } from '../lib/presets'

const rows = PRESETS.planar2R.rows,
  l1 = rows[0].a,
  l2 = rows[1].a
const prof = {
  linear: { s: (t: number) => t, v: () => 1, a: () => 0 },
  cubic: {
    s: (t: number) => 3 * t * t - 2 * t ** 3,
    v: (t: number) => 6 * t - 6 * t * t,
    a: (t: number) => 6 - 12 * t,
  },
  quintic: {
    s: (t: number) => 10 * t ** 3 - 15 * t ** 4 + 6 * t ** 5,
    v: (t: number) => 30 * t * t - 60 * t ** 3 + 30 * t ** 4,
    a: (t: number) => 60 * t - 180 * t * t + 120 * t ** 3,
  },
}
type Prof = keyof typeof prof
const fk = (q: number[]): [number, number] => [
  l1 * Math.cos(q[0]) + l2 * Math.cos(q[0] + q[1]),
  l1 * Math.sin(q[0]) + l2 * Math.sin(q[0] + q[1]),
]
function ik(x: number, y: number, sg: number): number[] {
  const c2 = Math.max(-1, Math.min(1, (x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2))),
    s2 = sg * Math.sqrt(1 - c2 * c2)
  return [Math.atan2(y, x) - Math.atan2(l2 * s2, l1 + l2 * c2), Math.atan2(s2, c2)]
}

export default function L14Trajectory() {
  const [v, set] = useVals({ a1: -40, a2: 90, b1: 70, b2: 60, tf: 2, prof: 'quintic', mode: 'joint', tau: 0 })
  const [playing, setPlaying] = useState(false)
  useRaf((dt) => {
    const nt = Math.min(1, v.tau + dt / v.tf)
    set('tau', nt)
    if (nt >= 1) setPlaying(false)
  }, playing)

  const q0 = [v.a1 * D2R, v.a2 * D2R],
    q1 = [v.b1 * D2R, v.b2 * D2R],
    sg = q0[1] >= 0 ? 1 : -1
  const P = prof[v.prof as Prof]
  const pose = (s: number): number[] => {
    if (v.mode === 'joint') return q0.map((a, i) => a + (q1[i] - a) * s)
    const p0 = fk(q0),
      p1 = fk(q1)
    return ik(p0[0] + (p1[0] - p0[0]) * s, p0[1] + (p1[1] - p0[1]) * s, sg)
  }
  const path = useMemo<Vec3[]>(
    () => Array.from({ length: 81 }, (_, i) => [...fk(pose(i / 80)), 0.02] as Vec3),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [v.a1, v.a2, v.b1, v.b2, v.mode],
  )
  const q = pose(P.s(v.tau))
  const T = Array.from({ length: 101 }, (_, i) => i / 100)
  const t = T.map((x) => x * v.tf)
  return (
    <Lab
      title="Joint-space vs Cartesian trajectory (planar 2R)"
      cam={{ dist: 7, az: -70, el: 50, target: [1.2, 0.6, 0] }}
      readout={`s(\\tau)=${num(P.s(v.tau), 3)},\\quad \\theta_1=${num(q[0] / D2R, 1)}^\\circ,\\ \\theta_2=${num(q[1] / D2R, 1)}^\\circ,\\quad \\text{tip}=(${fk(
        q,
      )
        .map((x) => num(x, 2))
        .join(',\\ ')})`}
      below={
        <Plot
          marker={v.tau * v.tf}
          xlabel="t [s]"
          series={[
            { x: t, y: T.map((x) => P.s(x)), label: 's(t) position' },
            { x: t, y: T.map((x) => P.v(x) / v.tf), label: 'ṡ velocity' },
            { x: t, y: T.map((x) => P.a(x) / v.tf / v.tf), label: 's̈ acceleration' },
          ]}
        />
      }
      controls={
        <>
          <Slider label="\theta_1^{start}" value={v.a1} min={-180} max={180} onChange={(x) => set('a1', x)} />
          <Slider label="\theta_2^{start}" value={v.a2} min={-170} max={170} onChange={(x) => set('a2', x)} />
          <Slider label="\theta_1^{end}" value={v.b1} min={-180} max={180} onChange={(x) => set('b1', x)} />
          <Slider label="\theta_2^{end}" value={v.b2} min={-170} max={170} onChange={(x) => set('b2', x)} />
          <Slider
            label="t_f"
            value={v.tf}
            min={0.5}
            max={5}
            step={0.1}
            unit=" s"
            onChange={(x) => set('tf', x)}
          />
          <Choice
            label="Time profile"
            value={v.prof as Prof}
            options={[
              ['quintic', 'quintic'],
              ['cubic', 'cubic'],
              ['linear', 'linear (bad)'],
            ]}
            onChange={(x) => set('prof', x)}
          />
          <Choice
            label="Path space"
            value={v.mode as 'joint' | 'cart'}
            options={[
              ['joint', 'joint-space'],
              ['cart', 'Cartesian straight line'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider
            label="\tau=t/t_f"
            value={v.tau}
            min={0}
            max={1}
            step={0.005}
            unit=""
            onChange={(x) => set('tau', x)}
          />
          <Btn
            on={playing}
            onClick={() => {
              if (!playing && v.tau >= 1) set('tau', 0)
              setPlaying(!playing)
            }}
          >
            {playing ? '⏸ Pause' : '▶ Play'}
          </Btn>
        </>
      }
    >
      <Arm rows={rows} q={q} frameLen={0.25} linkR={0.06} />
      <Arm rows={rows} q={q0} frames={false} ghost linkR={0.03} color="#6fb1ff" />
      <Arm rows={rows} q={q1} frames={false} ghost linkR={0.03} color="#3ddc84" />
      <Path points={path} />
    </Lab>
  )
}
