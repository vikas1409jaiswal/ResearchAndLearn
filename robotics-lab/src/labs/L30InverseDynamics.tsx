import { useMemo, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Plot } from '@shared/components/Plot'
import { Arm } from '../components/three'
import { useRaf, useVals } from '@shared/vals'
import { D2R, num, rot, type JointRow } from '../lib/math'

const g0 = 9.81,
  L1 = 1.2,
  L2 = 1.0
const rows: JointRow[] = [
  { t: 'R', th: 0, d: 0, a: L1, al: 0, lo: -180, hi: 180 },
  { t: 'R', th: 0, d: 0, a: L2, al: 0, lo: -180, hi: 180 },
]
const base = rot('x', Math.PI / 2)
const quin = (s: number) => ({
  s: 10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5,
  v: 30 * s ** 2 - 60 * s ** 3 + 30 * s ** 4,
  a: 60 * s - 180 * s ** 2 + 120 * s ** 3,
})

/** Inverse dynamics of the vertical 2R arm; returns the three torque contributions for each joint. */
function idyn(q: number[], w: number[], a: number[], m1: number, m2: number, grav: number) {
  const lc1 = L1 / 2,
    lc2 = L2 / 2,
    I1 = (m1 * L1 * L1) / 12,
    I2 = (m2 * L2 * L2) / 12
  const c2 = Math.cos(q[1]),
    s2 = Math.sin(q[1]),
    c12 = Math.cos(q[0] + q[1]),
    h = m2 * L1 * lc2 * s2
  const M11 = m1 * lc1 * lc1 + I1 + m2 * (L1 * L1 + lc2 * lc2 + 2 * L1 * lc2 * c2) + I2,
    M12 = m2 * (lc2 * lc2 + L1 * lc2 * c2) + I2,
    M22 = m2 * lc2 * lc2 + I2
  const G = [
    grav * ((m1 * lc1 + m2 * L1) * g0 * Math.cos(q[0]) + m2 * lc2 * g0 * c12),
    grav * m2 * lc2 * g0 * c12,
  ]
  const inert = [M11 * a[0] + M12 * a[1], M12 * a[0] + M22 * a[1]]
  const cor = [-h * (2 * w[0] * w[1] + w[1] * w[1]), h * w[0] * w[0]]
  return { inert, cor, G, tau: [inert[0] + cor[0] + G[0], inert[1] + cor[1] + G[1]] }
}

export default function L30InverseDynamics() {
  const [v, set] = useVals({
    a1: -60,
    a2: 30,
    b1: 30,
    b2: 90,
    tf: 1.5,
    m1: 3,
    m2: 2,
    grav: 'on',
    joint: '1',
    tau: 0.4,
  })
  const [play, setPlay] = useState(false)
  useRaf((dt) => {
    const n = v.tau + dt / v.tf
    set('tau', n >= 1 ? 0 : n)
  }, play)
  const q0 = [v.a1 * D2R, v.a2 * D2R],
    q1 = [v.b1 * D2R, v.b2 * D2R],
    gr = v.grav === 'on' ? 1 : 0
  const at = (s: number) => {
    const p = quin(s)
    const q = q0.map((a, i) => a + (q1[i] - a) * p.s),
      w = q0.map((a, i) => ((q1[i] - a) * p.v) / v.tf),
      ac = q0.map((a, i) => ((q1[i] - a) * p.a) / v.tf ** 2)
    return { q, ...idyn(q, w, ac, v.m1, v.m2, gr) }
  }
  const data = useMemo(
    () => Array.from({ length: 101 }, (_, i) => at(i / 100)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [v.a1, v.a2, v.b1, v.b2, v.tf, v.m1, v.m2, v.grav],
  )
  const j = v.joint === '1' ? 0 : 1,
    T = data.map((_, i) => (i / 100) * v.tf),
    now = at(v.tau)
  const peak = (k: number) => Math.max(...data.map((d) => Math.abs(d.tau[k])))
  return (
    <Lab
      title="Inverse dynamics along a quintic trajectory (vertical 2R)"
      sub="τ = M(q) q̈ + C(q,q̇) + G(q)"
      cam={{ dist: 7, az: -80, el: 12, target: [0.8, 0, 0.2] }}
      readout={`\\text{now: }\\tau=(${now.tau.map((x) => num(x, 1)).join(',\\ ')})\\ \\text{N m}\\qquad \\text{peak }|\\tau|=(${num(peak(0), 1)},\\ ${num(peak(1), 1)})\\ \\text{N m}\\qquad \\text{(joint ${j + 1}: inertial }${num(now.inert[j], 1)},\\ \\text{Coriolis }${num(now.cor[j], 1)},\\ \\text{gravity }${num(now.G[j], 1)})`}
      below={
        <Plot
          marker={v.tau * v.tf}
          xlabel="t [s]"
          series={[
            { x: T, y: data.map((d) => d.tau[j]), label: `τ${j + 1} total` },
            { x: T, y: data.map((d) => d.inert[j]), label: 'M q̈ inertial' },
            { x: T, y: data.map((d) => d.cor[j]), label: 'Coriolis/centripetal' },
            { x: T, y: data.map((d) => d.G[j]), label: 'gravity' },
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
            name="move time"
            def="Duration of the move. Inertial and Coriolis torques scale as 1/tf² — halve the time and they quadruple, while gravity stays the same."
            value={v.tf}
            min={0.3}
            max={4}
            step={0.1}
            unit=" s"
            onChange={(x) => set('tf', x)}
          />
          <Slider
            label="m_1"
            value={v.m1}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('m1', x)}
          />
          <Slider
            label="m_2"
            value={v.m2}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('m2', x)}
          />
          <Choice
            label="Plotted joint"
            value={v.joint as '1' | '2'}
            options={[
              ['1', 'plot joint 1'],
              ['2', 'plot joint 2'],
            ]}
            onChange={(x) => set('joint', x)}
          />
          <Choice
            label="Gravity"
            value={v.grav as 'on' | 'off'}
            options={[
              ['on', 'gravity on'],
              ['off', 'gravity off (space)'],
            ]}
            onChange={(x) => set('grav', x)}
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
          <Btn on={play} onClick={() => setPlay(!play)}>
            {play ? '⏸ Pause' : '▶ Play'}
          </Btn>
          <Note>
            Use this to size motors: the peak of the total torque curve (not the average) decides the
            actuator. Shorten t_f and see which term takes over.
          </Note>
        </>
      }
    >
      <Arm rows={rows} q={now.q} base={base} frameLen={0.25} linkR={0.07} />
      <Arm rows={rows} q={q0} base={base} frames={false} ghost linkR={0.03} color="#6fb1ff" />
      <Arm rows={rows} q={q1} base={base} frames={false} ghost linkR={0.03} color="#3ddc84" />
    </Lab>
  )
}
