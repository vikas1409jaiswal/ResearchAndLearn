import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L06Failure() {
  const [v, set] = useVals({ s1: 200, s2: 80, Sy: 350 })
  const vm = Math.sqrt(v.s1 ** 2 - v.s1 * v.s2 + v.s2 ** 2),
    tr = Math.max(Math.abs(v.s1), Math.abs(v.s2), Math.abs(v.s1 - v.s2)),
    nvm = v.Sy / Math.max(vm, 1e-9),
    ntr = v.Sy / Math.max(tr, 1e-9)
  const tt = lin(0, 2 * Math.PI, 120),
    ex = tt.map((t) => ((Math.SQRT2 * Math.cos(t) + Math.sqrt(2 / 3) * Math.sin(t)) / Math.SQRT2) * v.Sy),
    ey = tt.map((t) => ((Math.SQRT2 * Math.cos(t) - Math.sqrt(2 / 3) * Math.sin(t)) / Math.SQRT2) * v.Sy)
  const hx = [1, 1, 0, -1, -1, 0, 1].map((x) => x * v.Sy),
    hy = [0, 1, 1, 0, -1, -1, 0].map((x) => x * v.Sy)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ex, y: ey, color: C.blue, label: 'von Mises' },
          { x: hx, y: hy, color: C.orange, label: 'Tresca' },
        ],
        opts: {
          xlabel: 'σ1 [MPa]',
          ylabel: 'σ2 [MPa]',
          xr: [-1.4 * v.Sy, 1.4 * v.Sy],
          yr: [-1.4 * v.Sy, 1.4 * v.Sy],
        },
        mark: [v.s1, v.s2],
      },
    ])
  }
  return (
    <Lab2D
      title="Static failure theories: von Mises and Tresca"
      sub="biaxial stress point against the yield envelopes (ductile material)"
      draw={draw}
      readout={`\\sigma'=\\sqrt{\\sigma_1^2-\\sigma_1\\sigma_2+\\sigma_2^2}=${fmt(vm, 1)}\\ \\text{MPa}\\ \\Rightarrow n_{VM}=${fmt(nvm, 2)}\\quad \\tau_{max}\\text{-theory}:\\ n=\\dfrac{S_y}{\\max(|\\sigma_1|,|\\sigma_2|,|\\sigma_1-\\sigma_2|)}=${fmt(ntr, 2)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="s1"
            label={'\\sigma_1'}
            name="principal stress 1"
            def="Normal stress on the first principal plane, where shear stress is zero. Positive is tension."
            min={-300}
            max={300}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="s2"
            label={'\\sigma_2'}
            name="principal stress 2"
            def="Normal stress on the second principal plane, at 90° to the first. The third principal stress is zero."
            min={-300}
            max={300}
            step={5}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="Sy"
            label={'S_y'}
            name="yield strength"
            def="Stress at which the material starts to deform permanently in a simple tension test. It sets the size of both envelopes."
            min={200}
            max={600}
            step={10}
            unit=" MPa"
          />
          <Note>
            {
              'The distortion-energy (von Mises) ellipse and the maximum-shear (Tresca) hexagon both pass through the uniaxial yield points (Sy, 0) and (0, Sy). Tresca lies inside the ellipse, so it is more conservative: it is exact for the pure-shear direction at 0.5 Sy while von Mises gives 0.577 Sy. A stress point inside both curves is safe; the safety factor is the ratio of the yield strength to the equivalent stress. Plane stress only.'
            }
          </Note>
        </>
      }
    />
  )
}
