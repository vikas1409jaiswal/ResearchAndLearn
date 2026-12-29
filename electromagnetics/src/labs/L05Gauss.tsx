import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L05Gauss() {
  const [v, set] = useVals({ a: 0.1, rho: 10, rp: 0.15 })
  const e0 = 8.854e-12,
    rho = v.rho * 1e-6,
    Q = (4 / 3) * Math.PI * v.a ** 3 * rho
  const E = (r: number) => (r < v.a ? (rho * r) / (3 * e0) : Q / (4 * Math.PI * e0 * r * r)),
    V = (r: number) => (r < v.a ? (rho / (6 * e0)) * (3 * v.a * v.a - r * r) : Q / (4 * Math.PI * e0 * r)),
    rs = lin(0.005, 0.9, 200)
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
    <Lab2D
      title="Gauss’s law: a uniformly charged sphere"
      sub="field and potential inside and outside; the 1/r² law and the linear interior"
      draw={draw}
      readout={`Q=\\tfrac43\\pi a^3\\rho_v=${fmt(Q * 1e9, 2)}\\ \\text{nC}\\quad E(r)=\\Big\\{\\begin{array}{ll}\\rho_vr/3\\varepsilon_0&r<a\\\\ Q/4\\pi\\varepsilon_0r^2&r>a\\end{array}\\quad E(r_p)=${fmt(E(v.rp) / 1000, 2)}\\ \\text{kV/m}\\quad V(r_p)=${fmt(V(v.rp) / 1000, 3)}\\ \\text{kV}`}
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
            name="probe radius"
            def="Distance from the centre of the sphere to the point where the field and potential are read."
            min={0.01}
            max={0.9}
            step={0.01}
            unit=" m"
          />
          <Note>
            {
              'Gauss’s law (the flux of D through any closed surface equals the enclosed charge) gives E immediately when the symmetry is spherical: choose a concentric sphere. Inside a uniformly charged sphere the enclosed charge grows like r³ so E rises linearly; outside, all of Q is enclosed so the field is that of a point charge. E is continuous at r = a (there is no surface charge). The potential is found by integrating E from infinity: V falls as 1/r outside and follows a parabola inside; V is continuous and finite everywhere.'
            }
          </Note>
        </>
      }
    />
  )
}
