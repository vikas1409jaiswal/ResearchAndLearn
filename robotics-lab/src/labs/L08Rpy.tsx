import { Choice, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Frame } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, I, R2D, R3tex, mul, num, rot, rpyFrom } from '../lib/math'

export default function L08Rpy() {
  const [v, set] = useVals({ al: 30, be: 25, ps: 40, mode: 'fixed', step: 3 })
  const Rx = rot('x', v.al * D2R),
    Ry = rot('y', v.be * D2R),
    Rz = rot('z', v.ps * D2R)
  let R = I()
  const seq = [Rx, Ry, Rz].slice(0, v.step)
  for (const M of seq) R = v.mode === 'fixed' ? mul(M, R) : mul(R, M)
  const { al, be, ps, lock } = rpyFrom(R)
  const f = (x: number) => `${num(x * R2D, 1)}^\\circ`
  const name = v.mode === 'fixed' ? 'R_z(\\psi)R_y(\\beta)R_x(\\alpha)' : 'R_x(\\alpha)R_y(\\beta)R_z(\\psi)'
  let t = `${name}\\ (k=${v.step})=\\left[\\vec n\\ \\vec s\\ \\vec a\\right]=${R3tex(R)}`
  if (v.mode === 'fixed' && v.step === 3)
    t += lock
      ? '\\quad\\textbf{gimbal lock: }c_\\beta=0\\Rightarrow\\text{only }\\alpha\\mp\\psi\\text{ recoverable}'
      : `\\quad\\Rightarrow\\ \\beta=${f(be)},\\ \\psi=${f(ps)},\\ \\alpha=${f(al)}`
  return (
    <Lab
      title="A ship in 3D: roll, pitch, yaw"
      sub="x forward · y port · z up"
      cam={{ dist: 7, az: -60, el: 22, target: [0, 0, 0.3] }}
      readout={t}
      controls={
        <>
          <Slider
            label="\alpha\ (\text{roll},\hat x)"
            value={v.al}
            min={-180}
            max={180}
            onChange={(x) => set('al', x)}
          />
          <Slider
            label="\beta\ (\text{pitch},\hat y)"
            value={v.be}
            min={-180}
            max={180}
            onChange={(x) => set('be', x)}
          />
          <Slider
            label="\psi\ (\text{yaw},\hat z)"
            value={v.ps}
            min={-180}
            max={180}
            onChange={(x) => set('ps', x)}
          />
          <Choice
            label="Rotation axes convention"
            value={v.mode as 'fixed' | 'local'}
            options={[
              ['fixed', 'Fixed axes (RPY: Rz·Ry·Rx)'],
              ['local', 'Local axes (x then y′ then z″: Rx·Ry·Rz)'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Slider
            label="\text{apply first … rotations}"
            value={v.step}
            min={0}
            max={3}
            unit=""
            onChange={(x) => set('step', x)}
          />
        </>
      }
    >
      <Axes len={1.8} sub="U" />
      <Box size={[1.8, 0.6, 0.25]} color="#888888" opacity={0.12} />
      <Frame T={R}>
        <Box size={[1.8, 0.6, 0.25]} color="#f0b429" opacity={0.9} />
        <Box size={[0.6, 0.4, 0.3]} color="#ffffff" position={[-0.2, 0, 0.27]} />
        <mesh position={[1.15, 0, 0]} rotation={[Math.PI / 4, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.3, 0.5, 4]} />
          <meshLambertMaterial color="#f0b429" />
        </mesh>
        <Axes len={1.1} sub="B" />
      </Frame>
    </Lab>
  )
}
