import { Line } from '@react-three/drei'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes } from '@shared/three/parts/basic'
import { fmt, lin, useVals } from '@shared/vals'
import {
  cylindrical,
  cylindricalCell,
  part,
  spherical,
  sphericalCell,
  type Range,
  type Vec,
} from '../lib/coordinates'

type System = 'cylindrical' | 'spherical'
const TURN: Range = [0, 1.5 * Math.PI] // three quarters of a turn, so that the inside can be seen

type Map3 = (u: number, v: number, w: number) => Vec

/** The twelve edges of a curved cell, as pairs of points. */
function edges(map: Map3, u: Range, v: Range, w: Range): Vec[] {
  const pairs: Vec[] = []
  const curve = (point: (t: number) => Vec) => {
    const points = lin(0, 1, 10).map(point)
    points.slice(1).forEach((p, i) => pairs.push(points[i], p))
  }
  const at = ([from, to]: Range, t: number) => from + (to - from) * t
  for (const a of [0, 1])
    for (const b of [0, 1]) {
      curve((t) => map(at(u, t), v[a], w[b]))
      curve((t) => map(u[a], at(v, t), w[b]))
      curve((t) => map(u[a], v[b], at(w, t)))
    }
  return pairs
}

export default function L03Cells() {
  const [v, set] = useVals({ system: 'spherical' as System, n: 4, i: 3, j: 2 })
  const i = Math.min(v.i, v.n) - 1,
    j = Math.min(v.j, v.n) - 1
  const sphere = v.system === 'spherical'
  const radius: Range = [0, 2]
  const second: Range = sphere ? [0, Math.PI] : [-1, 1]
  // Spherical: (rho, phi, theta). Cylindrical: (r, z, theta).
  const map: Map3 = sphere
    ? (rho, phi, theta) => spherical(rho, phi, theta)
    : (r, z, theta) => cylindrical(r, theta, z)
  const theta = part(TURN, 0, v.n)
  const grid = Array.from({ length: v.n }, (_, a) =>
    Array.from({ length: v.n }, (_, b) => edges(map, part(radius, a, v.n), part(second, b, v.n), theta)),
  ).flat(2)
  const chosenR = part(radius, i, v.n),
    chosenS = part(second, j, v.n),
    last = part(TURN, v.n - 1, v.n)
  const cell = sphere ? sphericalCell(chosenR, chosenS, theta) : cylindricalCell(chosenR, theta, chosenS)
  const error = (100 * (cell.estimate - cell.exact)) / cell.exact
  // The outline of the whole region
  const outline = edges(map, radius, second, TURN)
  return (
    <Lab
      title="Cells of curved coordinates"
      sub="the Jacobian is the size of a cell per unit of its coordinates"
      grid={false}
      cam={{ az: -40, el: 25, dist: 8.5, target: [0, 0, 0] }}
      readout={`dV\\approx ${sphere ? '\\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta' : 'r\\,dr\\,d\\theta\\,dz'}=${fmt(cell.estimate, 4)}\\ \\text{m}^3\\quad V_{exact}=${fmt(cell.exact, 4)}\\ \\text{m}^3\\quad \\text{error}=${fmt(error, 2)}\\%`}
      controls={
        <>
          <Choice
            label="Coordinate system"
            value={v.system}
            options={[
              ['spherical', 'spherical (ρ, φ, θ)'],
              ['cylindrical', 'cylindrical (r, θ, z)'],
            ]}
            onChange={(s) => set('system', s)}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="n"
            name="parts in each direction"
            def="Each coordinate range is cut into this many equal parts."
            min={2}
            max={8}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="i"
            label="i"
            name="cell, counted outwards"
            def="Which cell is marked, from the centre or axis outwards. Counted up to n."
            min={1}
            max={8}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="j"
            label="j"
            name={sphere ? 'cell, counted from the top' : 'cell, counted upwards'}
            def="Which layer of cells is marked: down from the pole in spherical coordinates, up in cylindrical. Counted up to n."
            min={1}
            max={8}
            step={1}
          />
          <Note>
            All cells span the same coordinate steps, but their sizes differ. The marked cell is yellow; the
            green one is the same cell at the far end of the turn: size does not depend on θ.
          </Note>
        </>
      }
    >
      <Line segments points={grid} color="#8ea2c8" lineWidth={1} />
      <Line segments points={outline} color="#e6e8ec" lineWidth={1.5} />
      <Line segments points={edges(map, chosenR, chosenS, theta)} color="#ffd166" lineWidth={3.5} />
      <Line segments points={edges(map, chosenR, chosenS, last)} color="#3ddc84" lineWidth={2.5} />
      <Axes len={2.5} th={0.012} />
    </Lab>
  )
}
