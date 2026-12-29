import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L06Dielectric() {
  const [v, set] = useVals({ A: 100, d1: 2, e1: 4, d2: 3, e2: 2, V: 1000 })
  const e0 = 8.854e-12,
    Aa = v.A * 1e-4,
    t1 = v.d1 / 1000,
    t2 = v.d2 / 1000,
    Cap = (e0 * Aa) / (t1 / v.e1 + t2 / v.e2),
    Dd = (Cap * v.V) / Aa,
    E1 = Dd / (e0 * v.e1),
    E2 = Dd / (e0 * v.e2),
    En = 0.5 * Cap * v.V * v.V * 1e3
  const xs = [0, t1, t1, t1 + t2].map((x) => x * 1000),
    Es = [E1, E1, E2, E2].map((x) => x / 1e3),
    xv = [0, t1 * 1000, (t1 + t2) * 1000],
    Vs = [v.V, v.V - E1 * t1, 0]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: xs, y: Es, color: C.orange, label: 'E(x) [kV/m]' }],
        opts: {
          xlabel: 'position x [mm]',
          ylabel: 'E [kV/m]',
          xr: [0, (t1 + t2) * 1000],
          yr: [0, (Math.max(E1, E2) / 1e3) * 1.2],
        },
      },
      {
        curves: [{ x: xv, y: Vs, color: C.blue, label: 'V(x) [V]' }],
        opts: {
          xlabel: 'position x [mm]',
          ylabel: 'potential [V]',
          xr: [0, (t1 + t2) * 1000],
          yr: [0, v.V * 1.05],
        },
      },
    ])
  }
  return (
    <Lab2D
      title="Two-layer dielectric capacitor"
      sub="D is continuous across the interface, E is not; the field concentrates in the lower-ε layer"
      draw={draw}
      readout={`C=\\dfrac{\\varepsilon_0A}{d_1/\\varepsilon_{r1}+d_2/\\varepsilon_{r2}}=${fmt(Cap * 1e12, 1)}\\ \\text{pF}\\quad D=${fmt(Dd * 1e6, 3)}\\ \\mu\\text{C/m}^2\\quad E_1=${fmt(E1 / 1e3, 1)},\\ E_2=${fmt(E2 / 1e3, 1)}\\ \\text{kV/m}\\quad W=${fmt(En, 2)}\\ \\text{mJ}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="A"
            label={'A'}
            name="plate area"
            def="Area of each capacitor plate. Capacitance is proportional to it."
            min={10}
            max={500}
            step={10}
            unit=" cm²"
          />
          <Sl
            v={v}
            set={set}
            k="d1"
            label={'d_1'}
            name="thickness of layer 1"
            def="Thickness of the dielectric next to the positive plate. A thicker layer takes a larger share of the voltage."
            min={0.5}
            max={10}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="e1"
            label={'\\varepsilon_{r1}'}
            name="relative permittivity 1"
            def="Permittivity of layer 1 divided by that of free space. The field is weaker in the layer with the higher value."
            min={1}
            max={20}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="d2"
            label={'d_2'}
            name="thickness of layer 2"
            def="Thickness of the dielectric next to the grounded plate. A thicker layer takes a larger share of the voltage."
            min={0.5}
            max={10}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="e2"
            label={'\\varepsilon_{r2}'}
            name="relative permittivity 2"
            def="Permittivity of layer 2 divided by that of free space. A value of 1 represents an air gap, where the field concentrates."
            min={1}
            max={20}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="V"
            label={'V'}
            name="applied voltage"
            def="Potential difference between the two plates. The stored energy grows with its square."
            min={100}
            max={5000}
            step={100}
            unit=" V"
          />
          <Note>
            {
              'The normal component of D is continuous across an uncharged interface, so D = ε0 εr1 E1 = ε0 εr2 E2: the field is larger in the layer with the smaller permittivity. The two layers behave like series capacitors, so 1/C = d1/(ε0 εr1 A) + d2/(ε0 εr2 A), and the voltage divides in proportion to d/εr. An air gap in a solid dielectric (εr about 1 against 4 or more) therefore sees a high field and breaks down first: the origin of partial discharge in cable insulation. Stored energy is ½ C V².'
            }
          </Note>
        </>
      }
    />
  )
}
