import { Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { gridLayout } from '@shared/three/math/layout'
import { Arrow, Axes, Path, type Vec3 } from '@shared/three/parts/basic'
import { VectorField } from '@shared/three/parts/fields'
import { fmt, lin, useVals } from '@shared/vals'
import { circulation, field, flux, gaussFlux, normalOf, rim, stokesCirculation } from '../lib/vectorCalculus'

const places = [-1.2, 0, 1.2].flatMap((z) => gridLayout(5, 5, 0.8).map(([x, y]): Vec3 => [x, y, z]))

export default function L04Flux() {
  const [v, set] = useVals({ w: 1, k: 1, R: 1, c: 0, tilt: 30 })
  const tilt = (v.tilt * Math.PI) / 180
  const F = field(v.w, v.k)
  const summed = flux(v.w, v.k, v.R, v.c),
    theorem = gaussFlux(v.k, v.R, v.c)
  const round = circulation(v.w, v.k, v.R, v.c, tilt),
    stokes = stokesCirculation(v.w, v.R, tilt)
  const circle = lin(0, 2 * Math.PI, 96).map((t) => rim(v.R, v.c, tilt, t))
  // An arrow head on the rim shows the sense of travel
  const head = rim(v.R, v.c, tilt, 0)
  const next = rim(v.R, v.c, tilt, 0.02)
  const along = next.map((p, i) => p - head[i]) as Vec3
  const size = Math.hypot(...along)
  return (
    <Lab
      title="Flux through a sphere and circulation round its disc"
      sub="F = (x³/3 − wy, y³/3 + wx, kz)"
      cam={{ az: -55, el: 28, dist: 9, target: [0, 0, 0] }}
      readout={`\\oiint\\mathbf F\\cdot\\mathbf n\\,dS=${fmt(summed)}\\ \\ (\\text{Gauss: }${fmt(theorem)})\\qquad\\oint\\mathbf F\\cdot d\\mathbf r=${fmt(round)}\\ \\ (\\text{Stokes: }${fmt(stokes)})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="w"
            label="w"
            name="swirl of the field"
            def="Strength of the rotation about the z axis. It gives the field its curl, 2w, and adds no flux."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label="k"
            name="spread along z"
            def="Strength of the z component kz. It is a source everywhere and has no curl."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label="R"
            name="radius"
            def="Radius of the sphere and of the disc through its centre."
            min={0.4}
            max={1.6}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="c"
            name="centre along x"
            def="Where the sphere and disc are. The divergence grows with distance from the z axis."
            min={-1.5}
            max={1.5}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="tilt"
            label="\beta"
            name="tilt of the disc"
            def="Angle between the disc's normal and the z axis, turned about the x direction."
            min={0}
            max={180}
            step={5}
            unit="°"
          />
          <Note>
            The blue sphere is the closed surface for Gauss. The yellow circle and its normal are the rim and
            direction for Stokes. The other numbers are sums over small patches and steps.
          </Note>
        </>
      }
    >
      <VectorField field={F} at={places} size={0.45} />
      <mesh position={[v.c, 0, 0]}>
        <sphereGeometry args={[v.R, 32, 20]} />
        <meshLambertMaterial color="#5b8cff" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <Path points={circle} color="#ffd166" width={3.5} />
      <group position={head}>
        <Arrow dir={along.map((a) => a / size) as Vec3} len={0.25} head={0.2} color="#ffd166" />
      </group>
      <group position={[v.c, 0, 0]}>
        <Arrow dir={normalOf(tilt)} len={v.R + 0.4} color="#ffd166" />
      </group>
      <Axes len={2.4} th={0.012} />
    </Lab>
  )
}
