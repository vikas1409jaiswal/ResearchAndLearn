import { Btn, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Label, Path, Seg, arcPoints } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { Particles } from '@shared/three/parts/Particles'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { pelton } from '../lib/motion.ts'
import { Vector } from './Vector.tsx'

const WHEEL = 1.7 // radius of the pitch circle in the picture
const BUCKETS = 14

export default function L06Momentum() {
  const [v, set] = useVals({ V: 30, d: 50, th: 165, share: 0.5 })
  const u = v.share * v.V
  const r = pelton(v.V, v.d / 1000, v.th, u)
  const clock = useClock(3600)
  const spin = (clock.t * u) / 15
  const th = (v.th * Math.PI) / 180
  // A cup: half of a torus-like surface, split in two by the ridge the jet hits
  const cup = (side: number): Vec3[][] =>
    lin(0, th, 14).map((a) =>
      lin(-0.25, 0.25, 4).map((w): Vec3 => [0.4 * Math.sin(a), side * 0.4 * (1 - Math.cos(a)), w]),
    )
  // The jet comes along +x at the bottom of the wheel, z = −WHEEL
  const jet = v.d / 500
  const dots: Vec3[] = lin(0, 1, 30).map((s) => [-3.5 + 3.5 * ((s + (clock.t * v.V) / 60) % 1), 0, -WHEEL])
  for (const side of [-1, 1])
    for (let i = 0; i < 14; i++) {
      const s = (i / 14 + (clock.t * v.V) / 60) % 1
      // After the cup the water leaves at theta to the jet, in the ground frame with the bucket's speed added
      const rel = v.V - u
      const dx = u + rel * Math.cos(th),
        dy = side * rel * Math.sin(th)
      // from the lip of the cup
      const lip = [0.4 * Math.sin(th), side * 0.4 * (1 - Math.cos(th))]
      dots.push([lip[0] + (dx / v.V) * s * 1.8, lip[1] + (dy / v.V) * s * 1.8, -WHEEL])
    }

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x = lin(0, 1, 50)
    const y = x.map((s) => pelton(v.V, v.d / 1000, v.th, s * v.V).power / 1000)
    const box = plotBox(g, { x: 62, y: 30, w: W - 82, h: H - 80 }, [{ x, y, color: C.orange }], {
      xr: [0, 1],
      xlabel: 'bucket speed u / V',
      ylabel: 'power [kW]',
    })
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(box.X(v.share), box.Y(r.power / 1000), 5, 0, 7)
    g.fill()
    text(g, 'best at u = V/2', box.X(0.5), 20, C.axis, 12, 'center')
  }

  return (
    <LabSplit
      title="Pelton bucket and jet"
      sub="momentum balance on the buckets of a wheel"
      cam={{ dist: 9, az: -70, el: 28, target: [-0.3, 0, -0.6] }}
      grid={false}
      draw={draw}
      readout={`F=\\rho Q(V-u)(1-\\cos\\theta)=${fmt(r.F / 1000)}\\ \\text{kN}\\quad P=Fu=${fmt(r.power / 1000, 1)}\\ \\text{kW}\\quad \\eta=${fmt(100 * r.eta, 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="V"
            label="V"
            name="jet speed"
            def="Speed of the water jet leaving the nozzle."
            min={10}
            max={60}
            step={1}
            unit=" m/s"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="d"
            name="jet diameter"
            def="Diameter of the jet. The flow rate is Q = πd²V/4."
            min={10}
            max={100}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="th"
            label="\theta"
            name="deflection angle"
            def="Angle through which a bucket turns the water, seen from the bucket."
            min={0}
            max={180}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="share"
            label="u/V"
            name="speed ratio"
            def="Speed of the buckets divided by the speed of the jet."
            min={0}
            max={1}
            step={0.05}
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            The whole jet is caught because a new bucket always arrives. A real bucket turns the water about
            165° so that it clears the next one.
          </Note>
        </>
      }
    >
      <group position={[0, 0, 0]} rotation={[0, -spin, 0]}>
        <Path points={arcPoints(WHEEL - 0.3, 0, 2 * Math.PI, 'xz')} color="#8fa3c7" width={3} />
        {lin(0, 2 * Math.PI, BUCKETS)
          .slice(1)
          .map((a) => (
            <Seg
              key={a}
              a={[0, 0, 0]}
              b={[(WHEEL - 0.3) * Math.cos(a), 0, (WHEEL - 0.3) * Math.sin(a)]}
              r={0.025}
              color="#8fa3c7"
            />
          ))}
        {lin(0, 2 * Math.PI, BUCKETS)
          .slice(1)
          .map((a) => (
            <Seg
              key={a}
              a={[(WHEEL - 0.3) * Math.cos(a), 0, (WHEEL - 0.3) * Math.sin(a)]}
              b={[(WHEEL + 0.1) * Math.cos(a), 0, (WHEEL + 0.1) * Math.sin(a)]}
              r={0.11}
              color="#e8c36a"
            />
          ))}
      </group>
      <group position={[0, 0, -WHEEL]}>
        <GridSurface rows={cup(1)} color={() => '#e8c36a'} />
        <GridSurface rows={cup(-1)} color={() => '#e8c36a'} />
      </group>
      <Seg a={[-3.8, 0, -WHEEL]} b={[-3.3, 0, -WHEEL]} r={jet + 0.08} color="#8fa3c7" />
      <Particles points={dots} r={Math.max(0.03, jet / 2)} color="#7fe0ff" />
      <Vector at={[0.45, 0, -WHEEL]} v={[Math.min(1.6, r.F / 1500), 0, 0]} color="#ff5560" th={0.05} />
      <Vector at={[0, 0, -WHEEL - 0.6]} v={[u / 30, 0, 0]} color="#3ddc84" />
      <Label position={[-3.5, 0, -WHEEL + 0.45]}>nozzle</Label>
      <Label position={[0.9, 0, -WHEEL - 0.6]}>u</Label>
      <Label position={[2, 0, -WHEEL + 0.15]}>force on bucket</Label>
    </LabSplit>
  )
}
