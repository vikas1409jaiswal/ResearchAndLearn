import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { onSphere } from '@shared/three/math/field'
import { length, scale, type Vec3 } from '@shared/three/math/vec'
import { Body } from '@shared/three/parts/Body'
import { VectorField } from '@shared/three/parts/fields'
import { Dimension, Label } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { enclosedCharge, EPS0, fieldAt, gaussFlux, potential, radialField, totalCharge } from '../lib/gauss'

export default function L05Gauss() {
  const [v, set] = useVals({ a: 0.1, rho: 10, rp: 0.15, d: 0 })
  const rho = v.rho * 1e-6,
    centre: Vec3 = [v.d, 0, 0]
  const E = (r: number) => radialField(v.a, rho, r),
    V = (r: number) => potential(v.a, rho, r)
  const Qin = enclosedCharge(v.a, rho, v.rp, v.d)
  // Round-off leaves a tiny remainder where the flux is zero
  const summed = gaussFlux(v.a, rho, v.rp, v.d)
  const flux = Math.abs(summed) < (1e-6 * totalCharge(v.a, rho)) / EPS0 ? 0 : summed
  // Scene units per metre: both spheres stay in view
  const S = Math.min(7, 1.3 / Math.max(v.a, v.rp), 2.4 / (v.d + v.rp))
  const where = scale(centre, S)
  // Arrows of the field on the Gaussian surface, in scene coordinates
  const on = onSphere(50, v.rp * S, where)
  const rs = lin(0.005, 0.9, 200)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: rs, y: rs.map((r) => E(r) / 1000), color: C.orange, label: 'E(r) [kV/m]' }],
        opts: { xlabel: 'radius r [m]', ylabel: 'E [kV/m]', xr: [0, 0.9] },
        mark: [v.rp, E(v.rp) / 1000],
      },
      {
        curves: [{ x: rs, y: rs.map((r) => V(r) / 1000), color: C.blue, label: 'V(r) [kV]' }],
        opts: { xlabel: 'radius r [m]', ylabel: 'V [kV]', xr: [0, 0.9] },
        mark: [v.rp, V(v.rp) / 1000],
      },
    ])
  }
  return (
    <LabSplit
      title="Gauss’s law: a uniformly charged sphere"
      sub="move the Gaussian surface: the flux through it is the charge inside divided by ε₀"
      cam={{ dist: 5.5, az: -70, el: 20, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\oint\\mathbf E\\cdot d\\mathbf S=${fmt(flux, 1)}\\ \\text{V·m}\\quad \\dfrac{Q_{enc}}{\\varepsilon_0}=${fmt(Qin / EPS0, 1)}\\ \\text{V·m}\\quad Q_{enc}=${fmt(Qin * 1e9, 2)}\\ \\text{nC of }${fmt(totalCharge(v.a, rho) * 1e9, 2)}\\\\ \\text{at distance } r \\text{ from the charge's centre:}\\quad E(r)=${fmt(E(v.rp) / 1000, 2)}\\ \\text{kV/m}\\quad V(r)=${fmt(V(v.rp) / 1000, 3)}\\ \\text{kV}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'a'}
            name="sphere radius"
            def="Radius of the charged sphere. The field grows linearly up to this radius and falls as 1/r² beyond it."
            min={0.02}
            max={0.3}
            step={0.01}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="rho"
            label={'\\rho_v'}
            name="charge density"
            def="Charge per unit volume, the same everywhere inside the sphere."
            min={1}
            max={100}
            step={1}
            unit=" µC/m³"
          />
          <Sl
            v={v}
            set={set}
            k="rp"
            label={'r'}
            name="Gaussian surface radius"
            def="Radius of the imagined closed sphere through which the flux is added up. The plots read E and V at this distance from the centre of the charge."
            min={0.01}
            max={0.9}
            step={0.01}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="Gaussian surface offset"
            def="Distance from the centre of the charged sphere to the centre of the Gaussian surface. At zero the two are concentric."
            min={0}
            max={0.5}
            step={0.01}
            unit=" m"
          />
          <Note>
            {
              'The arrows are the field on the Gaussian surface: longer is stronger. With the two spheres concentric every arrow has the same length and points straight out, so the flux is E·4πr² and E follows at once. Move the surface off centre and the field on it is no longer uniform, and can even point inwards, yet the flux, added up numerically over the surface, still equals the enclosed charge divided by ε₀. Gauss’s law always holds; symmetry is what lets it give E.'
            }
          </Note>
        </>
      }
    >
      <Body solids={[{ shape: 'ball', r: v.a * S, color: '#ff8c42' }]} opacity={0.75} />
      <mesh position={where}>
        <sphereGeometry args={[v.rp * S, 32, 20]} />
        <meshBasicMaterial color="#5b8cff" wireframe transparent opacity={0.18} />
      </mesh>
      <VectorField field={(p) => fieldAt(v.a, rho, scale(p, 1 / S))} at={on} size={0.35} />
      {length(centre) > 0 && <Dimension a={[0, 0, 0]} b={where} text={`d = ${v.d} m`} />}
      <Label position={[0, 0, -v.a * S - 0.2]}>charge</Label>
      <Label position={[where[0], 0, v.rp * S + 0.4]}>Gaussian surface</Label>
    </LabSplit>
  )
}
