import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Box, Label } from '@shared/three/parts/basic'
import { Particles } from '@shared/three/parts/Particles'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { transport } from '../lib/motion.ts'

export default function L25Transport() {
  const [v, set] = useVals({ U: 0.5, s: 1, r: 0 })
  const clock = useClock(2)
  const t = clock.t
  const m = transport(v.U, v.s, v.r)
  // The control volume is 0 ≤ x ≤ 1, drawn three units long
  const S = 3,
    X = (x: number) => (x - 0.8) * S
  const shift = v.U * t
  const dots: Vec3[] = []
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 4; k++) dots.push([X(shift + (i + 0.5) / 12), -0.45 + j * 0.3, -0.45 + k * 0.3])
  const inside = dots.filter((p) => p[0] < X(1))
  const out = dots.filter((p) => p[0] >= X(1))
  // Other fluid, which was upstream of the box at t = 0
  const incoming: Vec3[] = dots
    .flatMap(([x, y, z]): Vec3[] => [
      [x - S, y, z],
      [x - 2 * S, y, z],
    ])
    .filter((p) => p[0] >= X(0) && p[0] < X(Math.min(1, shift)))

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x = lin(0, 2, 40)
    const sys = x.map(m.system),
      cv = x.map(m.control)
    const box = plotBox(
      g,
      { x: 56, y: 30, w: W - 76, h: H - 80 },
      [
        { x, y: sys, color: C.orange, label: 'B of the system' },
        { x, y: cv, color: C.blue, label: 'B in the control volume' },
      ],
      {
        xr: [0, 2],
        yr: [Math.min(0, ...sys, ...cv), Math.max(...sys, ...cv) * 1.1],
        xlabel: 'time [s]',
        ylabel: 'amount B',
      },
    )
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(box.X(t), 30)
    g.lineTo(box.X(t), H - 50)
    g.stroke()
  }

  return (
    <LabSplit
      title="A system passing through a control volume"
      sub="orange: the system still inside · red: the part that has left · blue: other fluid that has come in"
      cam={{ dist: 9, az: -75, el: 18, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\left.\\dfrac{dB_{sys}}{dt}\\right|_{t=0}=${fmt(m.rate)}\\;=\\;\\underbrace{\\dfrac{\\partial}{\\partial t}\\int_{CV}\\rho b\\,dV}_{${fmt(m.storage)}}+\\underbrace{\\oint_{CS}\\rho b\\,\\vec V\\cdot d\\vec A}_{${fmt(m.netOut)}}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="U"
            label="U"
            name="flow speed"
            def="Uniform speed of the fluid along the duct."
            min={0}
            max={1}
            step={0.1}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="s"
            label="\partial b/\partial x"
            name="gradient of the property"
            def="How fast the amount per unit mass grows along the duct (the density is 1 kg/m³). The outflow carries more than the inflow when it is positive."
            min={-0.5}
            max={2}
            step={0.1}
            unit=" m⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label="\partial b/\partial t"
            name="local rate of change"
            def="How fast the amount per unit mass grows at a fixed point."
            min={-0.4}
            max={1}
            step={0.1}
            unit=" s⁻¹"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            At t = 0 the system fills the box. Later, part of it has left through the right face and other
            fluid has come in through the left.
          </Note>
        </>
      }
    >
      <Box size={[S, 1.3, 1.3]} position={[X(0.5), 0, 0]} color="#4da3ff" opacity={0.15} />
      <Particles points={inside} r={0.07} color="#ffb347" />
      <Particles points={out} r={0.07} color="#ff5560" />
      <Particles points={incoming} r={0.07} color="#4da3ff" />
      <Label position={[X(0.5), 0, 1]}>control volume (fixed)</Label>
      <Label position={[X(shift + 0.5), 0, -1]}>system (moves)</Label>
      <Label position={[X(1) + 0.4, 0, 0.8]}>out</Label>
      <Label position={[X(0) - 0.4, 0, 0.8]}>in</Label>
    </LabSplit>
  )
}
