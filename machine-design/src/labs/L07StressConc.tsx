import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L07StressConc() {
  const [v, set] = useVals({ dw: 0.3, w: 50, Sut: 690 })
  const Kt = (x: number) => 3.0 - 3.14 * x + 3.667 * x * x - 1.527 * x ** 3
  const ks = v.Sut / 6.895,
    sa = 0.246 - 3.08e-3 * ks + 1.51e-5 * ks * ks - 2.67e-8 * ks ** 3
  const q = (dmm: number) => 1 / (1 + sa / Math.sqrt(dmm / 2 / 25.4)),
    Kf = (x: number) => 1 + q(x * v.w) * (Kt(x) - 1)
  const xs = lin(0.05, 0.7, 80),
    kt0 = Kt(v.dw),
    kf0 = Kf(v.dw),
    q0 = q(v.dw * v.w)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: xs, y: xs.map(Kt), color: C.orange, label: 'Kt' },
          { x: xs, y: xs.map(Kf), color: C.blue, label: 'Kf' },
        ],
        opts: { xlabel: 'd/w', ylabel: 'concentration factor', xr: [0.05, 0.7], yr: [1, 3.2] },
        mark: [v.dw, kf0],
      },
    ])
  }
  return (
    <Lab2D
      title="Stress concentration and notch sensitivity"
      sub="flat plate with a central hole under tension: K_t, q and the fatigue factor K_f"
      draw={draw}
      readout={`K_t=3.00-3.14\\tfrac dw+3.667(\\tfrac dw)^2-1.527(\\tfrac dw)^3=${fmt(kt0, 2)}\\quad q=\\dfrac{1}{1+\\sqrt a/\\sqrt r}=${fmt(q0, 2)}\\quad K_f=1+q(K_t-1)=${fmt(kf0, 2)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="dw"
            label={'d/w'}
            name="hole diameter ÷ plate width"
            def="Size of the hole compared with the plate. As it grows, the stress concentration on the net section falls."
            min={0.05}
            max={0.7}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label={'w'}
            name="plate width"
            def="Full width of the plate. With the diameter ratio it gives the hole size, on which notch sensitivity depends."
            min={20}
            max={100}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="Sut"
            label={'S_{ut}'}
            name="tensile strength"
            def="Highest stress the steel carries in a tension test. Stronger steels are more sensitive to notches."
            min={300}
            max={1200}
            step={20}
            unit=" MPa"
          />
          <Note>
            {
              'Kt is the theoretical (elastic) peak-to-nominal stress ratio, based on net-section stress. Fatigue is less sensitive than the elastic peak implies for small notches in ductile steel: notch sensitivity q (0 to 1) uses the Neuber constant sqrt(a), which falls as the strength rises, so high-strength steels are more notch sensitive. Kf = 1 + q (Kt − 1) is applied to the alternating stress. Larger holes (larger notch radius) have q closer to 1.'
            }
          </Note>
        </>
      }
    />
  )
}
