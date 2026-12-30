import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { ClockControls } from '@shared/three/ClockControls'
import { Axes, Path, Pt } from '@shared/three/parts/basic'
import { add, scale } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { curve, frenet } from '../lib/particle'
import { Vector } from './Vector'

export default function L11Curvilinear() {
  const [v, set] = useVals({ a: 2.5, b: 1.5, c: 0.25, w: 1 })
  const T = (4 * Math.PI) / v.w // two turns
  const clock = useClock(T)
  const now = curve(v.a, v.b, v.c, v.w, clock.t)
  const f = frenet(now.v, now.a)
  return (
    <Lab
      title="A space curve and the frame that rides on it"
      sub="tangent, normal and binormal; the acceleration lies in the plane of the first two"
      cam={{ az: -55, el: 25, dist: 12, target: [0, 0, 1.4] }}
      readout={`v=${fmt(f.speed)}\\quad a_t=${fmt(Math.abs(f.at) < 1e-9 ? 0 : f.at)}\\quad a_n=${fmt(f.an)}\\quad \\rho=${f.curvature > 1e-9 ? fmt(1 / f.curvature) : '\\infty'}\\ \\text{m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="half-width along x"
            def="The curve winds round an elliptic cylinder of this half-width."
            min={0.5}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="b"
            name="half-width along y"
            def="Equal to a it gives a circular helix, with a steady speed."
            min={0.5}
            max={3}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="c"
            name="climb per radian"
            def="Height gained for each radian turned. Zero gives a flat ellipse."
            min={0}
            max={0.5}
            step={0.05}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label="\omega"
            name="turning rate"
            def="Radians of the parameter per second."
            min={0.2}
            max={2}
            step={0.1}
            unit=" rad/s"
          />
          <ClockControls clock={clock} />
          <Note>
            Red t: tangent. Green n: normal, towards the centre of curvature. Blue b: binormal. Yellow: the
            acceleration.
          </Note>
        </>
      }
    >
      <Path points={lin(0, T, 160).map((t) => curve(v.a, v.b, v.c, v.w, t).p)} color="#8ea2c8" />
      <Pt p={now.p} r={0.12} />
      <Vector at={now.p} v={f.T} color="#ff5560" label="t" />
      <Vector at={now.p} v={f.N} color="#3ddc84" label="n" />
      <Vector at={now.p} v={f.B} color="#5b8cff" label="b" />
      <Vector at={now.p} v={scale(now.a, 1)} color="#ffd166" per={0.5} label="a" />
      <Path
        points={[now.p, add(now.p, scale(f.N, f.curvature > 1e-9 ? Math.min(1 / f.curvature, 6) : 0))]}
        color="#3ddc84"
        dashed
      />
      <Axes len={2} th={0.01} />
    </Lab>
  )
}
