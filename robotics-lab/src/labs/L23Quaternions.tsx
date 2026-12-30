import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arrow, Axes, Box, Frame, Path } from '../components/three'
import { useRaf, useVals } from '@shared/vals'
import { useState } from 'react'
import { D2R, R2D, R3tex, num, rpy, type Vec3 } from '../lib/math'
import { matToQ, qFromAxisAngle, qToAxisAngle, qToMat, slerp, type Quat } from '../lib/quat'

const qTex = (q: Quat) =>
  `\\big(${num(q[0], 3)},\\ ${num(q[1], 3)},\\ ${num(q[2], 3)},\\ ${num(q[3], 3)}\\big)`
const body: Vec3 = [1.0, 0.6, 0.3]
const Cube = ({ T, c }: { T: number[]; c: string }) => (
  <Frame T={T}>
    <Axes len={1.1} labels={false} />
    <Box size={body} color={c} opacity={0.85} />
  </Frame>
)

export default function L23Quaternions() {
  const [v, set] = useVals({ mode: 'axis', az: 40, el: 35, th: 90, a: 150, b: 60, c: 20, t: 0.5 })
  const [play, setPlay] = useState(false)
  useRaf(
    (dt) => {
      const nt = v.t + dt / 3
      set('t', nt >= 1 ? 0 : nt)
    },
    play && v.mode === 'slerp',
  )

  if (v.mode === 'axis') {
    const n: Vec3 = [
      Math.cos(v.el * D2R) * Math.cos(v.az * D2R),
      Math.cos(v.el * D2R) * Math.sin(v.az * D2R),
      Math.sin(v.el * D2R),
    ]
    const q = qFromAxisAngle(n, v.th * D2R),
      R = qToMat(q)
    return (
      <Lab
        title="Axis–angle ↔ quaternion"
        sub="any rotation = one turn about one axis"
        cam={{ dist: 8, az: -60, el: 22 }}
        readout={`\\hat n=(${n.map((x) => num(x, 2)).join(',\\ ')}),\\ \\theta=${v.th}^\\circ\\ \\Rightarrow\\ q=\\big(\\cos\\tfrac\\theta2,\\ \\hat n\\sin\\tfrac\\theta2\\big)=${qTex(q)},\\qquad R=${R3tex(R)}`}
        controls={
          <>
            <Choice
              label="Demonstration"
              value={v.mode}
              options={[
                ['axis', 'axis–angle'],
                ['slerp', 'slerp vs Euler'],
              ]}
              onChange={(x) => set('mode', x)}
            />
            <Slider
              label="\varphi"
              name="axis azimuth"
              def="Heading of the rotation axis n̂ in the x–y plane."
              value={v.az}
              min={-180}
              max={180}
              onChange={(x) => set('az', x)}
            />
            <Slider
              label="\vartheta"
              name="axis elevation"
              def="Angle of n̂ above the x–y plane (90° = along z)."
              value={v.el}
              min={-90}
              max={90}
              onChange={(x) => set('el', x)}
            />
            <Slider
              label="\theta"
              name="rotation angle"
              def="How far the body turns about n̂ (right-hand rule). Quaternion q and −q describe the same rotation: θ and θ−360° give the same R."
              value={v.th}
              min={-180}
              max={360}
              onChange={(x) => set('th', x)}
            />
            <Note>
              The pink arrow is the axis n̂. Points on the axis do not move. Watch the quaternion: w=cos(θ/2)
              shrinks to 0 at θ=180°, and at θ=360° the quaternion is −1 yet the cube is back home.
            </Note>
          </>
        }
      >
        <Axes len={1.6} />
        <Cube T={R} c="#f0b429" />
        <Arrow dir={n} len={2} color="#ff7ad9" th={0.03} />
        <Path
          points={[
            [-n[0] * 2, -n[1] * 2, -n[2] * 2],
            [n[0] * 2, n[1] * 2, n[2] * 2],
          ]}
          color="#ff7ad9"
          dashed
        />
      </Lab>
    )
  }
  const Rend = rpy(v.a * D2R, v.b * D2R, v.c * D2R),
    qe = matToQ(Rend),
    aa = qToAxisAngle(qe)
  const qs = slerp([1, 0, 0, 0], qe, v.t),
    Rs = qToMat(qs)
  const Re = rpy(v.t * v.a * D2R, v.t * v.b * D2R, v.t * v.c * D2R)
  const trail = (f: (t: number) => number[]) =>
    Array.from({ length: 41 }, (_, i) => {
      const T = f(i / 40)
      return [T[0] * 1.1, T[4] * 1.1, T[8] * 1.1] as Vec3
    })
  const slTrail = trail((t) => qToMat(slerp([1, 0, 0, 0], qe, t))),
    euTrail = trail((t) => rpy(t * v.a * D2R, t * v.b * D2R, t * v.c * D2R))
  return (
    <Lab
      title="Interpolating orientation: slerp vs Euler angles"
      sub="left: slerp · right: linear in roll-pitch-yaw"
      cam={{ dist: 10, az: -60, el: 22 }}
      readout={`\\text{goal: }\\hat n=(${aa.n.map((x) => num(x, 2)).join(',\\ ')}),\\ \\theta=${num(aa.th * R2D, 1)}^\\circ,\\ q=${qTex(qe)}\\qquad \\text{slerp}(q_0,q_1,t)=\\tfrac{\\sin((1-t)\\Omega)q_0+\\sin(t\\Omega)q_1}{\\sin\\Omega}`}
      controls={
        <>
          <Choice
            label="Demonstration"
            value={v.mode}
            options={[
              ['axis', 'axis–angle'],
              ['slerp', 'slerp vs Euler'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider
            label="\alpha_{goal}"
            name="goal roll"
            def="Roll (about x̂) of the target orientation, applied as R=Rz(ψ)Ry(β)Rx(α)."
            value={v.a}
            min={-180}
            max={180}
            onChange={(x) => set('a', x)}
          />
          <Slider
            label="\beta_{goal}"
            name="goal pitch"
            def="Pitch (about ŷ) of the target orientation."
            value={v.b}
            min={-90}
            max={90}
            onChange={(x) => set('b', x)}
          />
          <Slider
            label="\psi_{goal}"
            name="goal yaw"
            def="Yaw (about ẑ) of the target orientation."
            value={v.c}
            min={-180}
            max={180}
            onChange={(x) => set('c', x)}
          />
          <Slider
            label="t"
            name="interpolation"
            def="0 = start (identity), 1 = goal. Slerp turns at constant angular speed about a single fixed axis."
            value={v.t}
            min={0}
            max={1}
            step={0.01}
            unit=""
            onChange={(x) => set('t', x)}
          />
          <Btn on={play} onClick={() => setPlay(!play)}>
            {play ? '⏸ Pause' : '▶ Play'}
          </Btn>
          <Note>
            Dotted trails = path of the cube's x-axis tip. Slerp follows a great-circle arc (shortest
            rotation). Euler-angle interpolation wanders along a curved path, especially for large combined
            angles.
          </Note>
        </>
      }
    >
      <group position={[-2.3, 0, 0]}>
        <Axes len={1.2} labels={false} />
        <Cube T={Rs} c="#3ddc84" />
        <Path points={slTrail.map((p) => [p[0], p[1], p[2]] as Vec3)} color="#3ddc84" dashed />
      </group>
      <group position={[2.3, 0, 0]}>
        <Axes len={1.2} labels={false} />
        <Cube T={Re} c="#6fb1ff" />
        <Path points={euTrail} color="#6fb1ff" dashed />
      </group>
    </Lab>
  )
}
