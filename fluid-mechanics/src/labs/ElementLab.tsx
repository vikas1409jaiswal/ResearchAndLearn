import { Btn, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { AxisFrame } from '@shared/three/parts/AxisFrame'
import { Path, Pt } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { element } from '../lib/motion.ts'
import { Vector } from './Vector.tsx'

export function ElementLab() {
  const [v, set] = useVals({ e: 0, a: 1, b: -1, U: 0.5 })
  const clock = useClock(3)
  const t = clock.t
  const el = element(v.e, v.a, v.b)
  const shift = v.U * (t - 1.5)
  const at = (x: number, y: number, z: number): Vec3 => {
    const [px, py] = el.move(x, y, t)
    return [px + shift, py, z]
  }
  const half = 0.6
  const square = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
    [-half, -half],
  ]
  const face = lin(-half, half, 4).map((y) => lin(-half, half, 4).map((x) => at(x, y, 0.35)))

  return (
    <Lab
      title="A fluid element that moves, spins and deforms"
      sub="an element of a flow with a constant velocity gradient, followed from a square"
      cam={{ dist: 5.2, az: -90, el: 62, target: [0, 0, 0] }}
      readout={`\\omega_z=\\dfrac{\\partial v}{\\partial x}-\\dfrac{\\partial u}{\\partial y}=${fmt(el.vorticity)}\\ \\text{s}^{-1}\\quad \\varepsilon_{xy}=\\tfrac12\\left(\\dfrac{\\partial u}{\\partial y}+\\dfrac{\\partial v}{\\partial x}\\right)=${fmt(el.shear)}\\quad \\varepsilon_{xx}=-\\varepsilon_{yy}=${fmt(el.stretch)}\\quad t=${fmt(t, 1)}\\ \\text{s}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="\partial u/\partial y"
            name="shear of u"
            def="Rate at which the x velocity grows with y."
            min={-1}
            max={1}
            step={0.1}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="\partial v/\partial x"
            name="shear of v"
            def="Rate at which the y velocity grows with x."
            min={-1}
            max={1}
            step={0.1}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label="\partial u/\partial x"
            name="stretching rate"
            def="Rate of stretching along x. The flow is incompressible, so y shrinks at the same rate."
            min={-0.5}
            max={0.5}
            step={0.05}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="U"
            label="U"
            name="translation speed"
            def="Speed at which the whole element is carried along x."
            min={0}
            max={1}
            step={0.1}
            unit=" m/s"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            The dashed square is the element at the start. With the two shears equal and opposite it spins
            without changing shape; with them equal it deforms without spinning.
          </Note>
        </>
      }
    >
      <GridSurface rows={face} color={(j, i) => ((i + j) % 2 ? '#4da3ff' : '#7fe0ff')} opacity={0.85} />
      <Path points={square.map(([x, y]): Vec3 => [x + shift, y, 0.3])} dashed />
      <Path points={square.map(([x, y]) => at(x, y, 0.37))} width={3} color="#ffb347" />
      {/* A cross fixed in the fluid: its mean turning is the spin */}
      <Path points={[at(-half, 0, 0.38), at(half, 0, 0.38)]} color="#ff5560" width={3} />
      <Path points={[at(0, -half, 0.38), at(0, half, 0.38)]} color="#3ddc84" width={3} />
      <Pt p={at(half, 0, 0.4)} r={0.08} color="#ff5560" />
      <Vector at={[shift, 0, 0.45]} v={[v.U, 0, 0]} color="#c58bff" />
      <AxisFrame from={[-2.4, -1.8, 0]} to={[2.4, 1.8, 1]} names={['x', 'y', 'z']} />
    </Lab>
  )
}
