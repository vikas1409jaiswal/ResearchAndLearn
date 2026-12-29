import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Helmholtz() {
  const [v, set] = useVals({ a: 100, N: 100, I: 1, sa: 1 })
  const mu0 = 4e-7 * Math.PI,
    a = v.a / 1000,
    s = v.sa * a,
    B = (z: number) =>
      ((mu0 * v.N * v.I * a * a) / 2) *
      (1 / (a * a + (z - s / 2) ** 2) ** 1.5 + 1 / (a * a + (z + s / 2) ** 2) ** 1.5) *
      1e3,
    zs = lin(-1.5 * a, 1.5 * a, 200)
  const B0 = B(0),
    dev = (100 * (B(0.2 * a) - B0)) / B0,
    one = ((mu0 * v.N * v.I) / (2 * a)) * 1e3
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: zs.map((z) => z * 1000), y: zs.map(B), color: C.orange, label: 'B on axis [mT]' },
          { x: [zs[0] * 1000, zs[zs.length - 1] * 1000], y: [B0, B0], color: C.axis, label: 'centre value' },
        ],
        opts: {
          xlabel: 'axial position z [mm]',
          ylabel: 'B [mT]',
          xr: [zs[0] * 1000, zs[zs.length - 1] * 1000],
          yr: [0, Math.max(B0 * 1.6, 0.01)],
        },
        mark: [0, B0],
      },
    ])
  }
  return (
    <Lab2D
      title="Biot–Savart: a circular loop and the Helmholtz pair"
      sub="on-axis flux density of two coaxial coils; uniform field when the separation equals the radius"
      draw={draw}
      readout={`B_{loop}(z)=\\dfrac{\\mu_0NIa^2}{2(a^2+z^2)^{3/2}}\\quad B_{centre}=${fmt(B0, 3)}\\ \\text{mT}\\ (\\text{single coil }${fmt(one, 3)}\\ \\text{mT})\\quad \\text{change at }z=0.2a:\\ ${fmt(dev, 2)}\\%\\quad \\text{Helmholtz: }B=0.716\\dfrac{\\mu_0NI}{a}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'a'}
            name="coil radius"
            def="Mean radius of each of the two coils. For the same current and turns, a larger coil gives a weaker field at the centre."
            min={50}
            max={200}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="turns per coil"
            def="Number of times the wire goes round each coil. The field is proportional to it."
            min={10}
            max={500}
            step={10}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="I"
            label={'I'}
            name="current"
            def="Current in both coils, flowing in the same direction. The field is proportional to it."
            min={0.1}
            max={5}
            step={0.1}
            unit=" A"
          />
          <Sl
            v={v}
            set={set}
            k="sa"
            label={'s/a'}
            name="separation ÷ radius"
            def="Distance between the coils divided by their radius. A value of 1 is the Helmholtz arrangement, with the most uniform field."
            min={0.2}
            max={2.5}
            step={0.05}
            unit=""
          />
          <Note>
            {
              'Integrating the Biot–Savart law around a circular loop gives the on-axis field μ0 I a²/[2(a² + z²)^(3/2)]. Two such coils spaced one radius apart (the Helmholtz arrangement, s/a = 1) have a vanishing first and second derivative of B at the midpoint, so the field is uniform to about 1 % over the central region: the standard way to make a uniform magnetic field. With a smaller separation the field has a peak at the centre; with a larger one it is double-humped with a dip. The centre value for a Helmholtz pair is (4/5)^(3/2) μ0 N I/a = 0.716 μ0 N I/a.'
            }
          </Note>
        </>
      }
    />
  )
}
