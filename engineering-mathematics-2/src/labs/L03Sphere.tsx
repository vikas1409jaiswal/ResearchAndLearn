import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Path, Pt, Seg, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { mobius, toSphere } from '../lib/complex'
import { type Cx } from '@shared/numeric'

type Map = 'shift' | 'stretch' | 'turn' | 'invert' | 'cayley'

/** a, b, c, d of each map (a z + b)/(c z + d), for the parameter k */
const COEFFICIENTS: Record<Map, (k: number) => [Cx, Cx, Cx, Cx]> = {
  shift: (k) => [
    [1, 0],
    [k, 0],
    [0, 0],
    [1, 0],
  ],
  stretch: (k) => [
    [k, 0],
    [0, 0],
    [0, 0],
    [1, 0],
  ],
  turn: (k) => [
    [Math.cos(k), Math.sin(k)],
    [0, 0],
    [0, 0],
    [1, 0],
  ],
  invert: () => [
    [0, 0],
    [1, 0],
    [1, 0],
    [0, 0],
  ],
  cayley: () => [
    [1, 0],
    [0, -1],
    [1, 0],
    [0, 1],
  ],
}

// The plane passes through the centre of the sphere: that is the plane toSphere projects from
const flat = ([x, y]: Cx): Vec3 => [x, y, 0]
const near = (z: Cx) => Math.hypot(z[0], z[1]) < 6

export default function L03Sphere() {
  const [v, set] = useVals({ map: 'invert' as Map, cx: 1, cy: 0, r: 0.5, k: 1.5 })
  const [a, b, c, d] = COEFFICIENTS[v.map](v.k)
  const circle = lin(0, 2 * Math.PI, 240).map((t): Cx => [v.cx + v.r * Math.cos(t), v.cy + v.r * Math.sin(t)])
  const image = circle.map((z) => mobius(a, b, c, d, z))
  // The part of the image in the plane is cut into pieces that stay in view
  const pieces: Vec3[][] = [[]]
  for (const w of image)
    if (near(w)) pieces[pieces.length - 1].push(flat(w))
    else if (pieces[pieces.length - 1].length) pieces.push([])
  const lift = (z: Cx): Vec3 => (Number.isFinite(z[0]) ? toSphere(z) : [0, 0, 1])
  const centre = mobius(a, b, c, d, [v.cx, v.cy])
  const through = Math.abs(Math.hypot(v.cx, v.cy) - v.r) < 1e-9 && v.map === 'invert'
  return (
    <Lab
      title="A circle, its image and the Riemann sphere"
      sub="bilinear maps take circles and lines to circles and lines"
      cam={{ az: -70, el: 28, dist: 9, target: [0, 0, 0] }}
      grid={false}
      readout={
        (Number.isFinite(centre[0])
          ? `\\text{image of the centre}=${fmt(centre[0])}${centre[1] < 0 ? '-' : '+'}${fmt(Math.abs(centre[1]))}i`
          : `\\text{the centre goes to }\\infty`) +
        (through ? `\\qquad\\text{the image is a straight line}` : '')
      }
      controls={
        <>
          <Choice
            label="Map"
            value={v.map}
            options={[
              ['shift', 'shift z + k'],
              ['stretch', 'stretch kz'],
              ['turn', 'turn e^{ik} z'],
              ['invert', 'inversion 1/z'],
              ['cayley', 'Cayley (z − i)/(z + i)'],
            ]}
            onChange={(m) => set('map', m)}
          />
          <Sl
            v={v}
            set={set}
            k="cx"
            label="a"
            name="centre of the circle, real part"
            def="The circle in the z plane that is mapped."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="cy"
            label="b"
            name="centre of the circle, imaginary part"
            def="The other coordinate of the centre."
            min={-2}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label="r"
            name="radius of the circle"
            def="With inversion, a circle through 0 is mapped to a straight line."
            min={0.1}
            max={2}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label="k"
            name="parameter of the map"
            def="The shift, the stretch factor or the angle in radians. Inversion and the Cayley map do not use it."
            min={0.2}
            max={3}
            step={0.1}
          />
          <Note>
            White: the circle. Yellow: its image. Each is drawn in the plane through the centre and lifted to
            the sphere along the line from the north pole. A straight line in the plane is a circle through
            the pole.
          </Note>
        </>
      }
    >
      <mesh>
        <sphereGeometry args={[1, 48, 32]} />
        <meshLambertMaterial color="#5b8cff" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      {lin(0, Math.PI, 7).map((t) => (
        <Path
          key={t}
          points={lin(0, 2 * Math.PI, 60).map((s): Vec3 => [
            Math.sin(s) * Math.cos(t),
            Math.sin(s) * Math.sin(t),
            Math.cos(s),
          ])}
          color="#56648a"
          width={1}
        />
      ))}
      <Path points={circle.map(flat)} width={2.5} />
      <Path points={circle.map(lift)} width={2.5} />
      {pieces.map((p, i) => (
        <Path key={i} points={p} color="#ffd166" width={3} />
      ))}
      <Path points={image.map(lift)} color="#ffd166" width={4} />
      <Pt p={[0, 0, 1]} color="#ff5560" />
      <Seg a={[0, 0, 1]} b={flat(circle[0])} r={0.008} color="#ff5560" />
      <Axes len={2.8} th={0.01} labels={false} />
      <Label position={[3, 0, 0]}>Re</Label>
      <Label position={[0, 3, 0]}>Im</Label>
      <Label position={[0, 0, 1.25]}>∞</Label>
    </Lab>
  )
}
