import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13Waveguide() {
  const [v, set] = useVals({ a: 22.86, b: 10.16, f: 10 })
  const c = 3e8,
    fc = (m: number, n: number) =>
      ((c / 2) * Math.sqrt((m / (v.a / 1000)) ** 2 + (n / (v.b / 1000)) ** 2)) / 1e9,
    fc10 = fc(1, 0),
    fs = lin(fc10 * 1.01, fc10 * 3, 150),
    fo = v.f,
    sq = (ff: number) => Math.sqrt(Math.max(0, 1 - (fc10 / ff) ** 2))
  const vg = (ff: number) => sq(ff),
    vpp = (ff: number) => (sq(ff) > 0 ? 1 / sq(ff) : NaN),
    modes: string[] = []
  for (let m = 0; m < 4; m++)
    for (let n = 0; n < 4; n++) if (m + n > 0 && fc(m, n) < fo) modes.push('TE' + m + n)
  const lg = sq(fo) > 0 ? (c / (fo * 1e9) / sq(fo)) * 1000 : NaN,
    zte = sq(fo) > 0 ? 377 / sq(fo) : NaN,
    band = Math.min(fc(2, 0), fc(0, 1))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: fs, y: fs.map(vpp), color: C.orange, label: 'phase velocity / c' },
          { x: fs, y: fs.map(vg), color: C.blue, label: 'group velocity / c' },
          { x: [fs[0], fs[fs.length - 1]], y: [1, 1], color: C.axis, label: 'c' },
        ],
        opts: {
          xlabel: 'frequency [GHz]',
          ylabel: 'velocity / c',
          xr: [fs[0], fs[fs.length - 1]],
          yr: [0, 4],
        },
        mark: sq(fo) > 0 ? [fo, vg(fo)] : undefined,
      },
    ])
  }
  return (
    <Lab2D
      title="Rectangular waveguide: cutoff and velocities"
      sub="TE10 dominant mode; phase velocity above and group velocity below c"
      draw={draw}
      readout={`f_{c,mn}=\\dfrac c2\\sqrt{(m/a)^2+(n/b)^2}:\\ f_{c,10}=${fmt(fc10, 3)}\\ \\text{GHz},\\ \\text{single-mode to }${fmt(band, 2)}\\ \\text{GHz}\\quad \\lambda_g=${fmt(lg, 1)}\\ \\text{mm}\\quad Z_{TE}=${fmt(zte, 0)}\\ \\Omega\\quad \\text{modes: }${modes.length ? modes.join(', ') : '\\\\text{none (below cutoff)}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'a'}
            name="wide dimension"
            def="Inner width of the guide. It sets the TE10 cutoff, c/2a, which is the lowest one as long as a is larger than b."
            min={10}
            max={60}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label={'b'}
            name="narrow dimension"
            def="Inner height of the guide. It decides where the TE01 mode starts, but does not affect the TE10 cutoff."
            min={5}
            max={40}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="operating frequency"
            def="Frequency of the wave sent into the guide. A mode travels only above its own cutoff frequency."
            min={3}
            max={40}
            step={0.1}
            unit=" GHz"
          />
          <Note>
            {
              'A hollow metal pipe supports waves only above a cutoff frequency fc = (c/2) sqrt((m/a)² + (n/b)²). Below it the field decays (evanescent); above it the guide wavelength λg = λ/sqrt(1 − (fc/f)²) is longer than in free space, the phase velocity exceeds c, and the group velocity (energy and signals) is below c; their product is c². The TE10 mode has the lowest cutoff, c/2a, and is used alone between fc10 and the next mode (for a = 2b that is 2 fc10): the standard WR-90 guide (22.86 by 10.16 mm) covers about 8.2 to 12.4 GHz. TE wave impedance is η/sqrt(1 − (fc/f)²).'
            }
          </Note>
        </>
      }
    />
  )
}
