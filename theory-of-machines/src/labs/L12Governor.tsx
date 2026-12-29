import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Governor() {
  const [v, set] = useVals({ m: 2, M: 10, l: 250, al: 40 })
  const Nof = (hm: number) => (60 / (2 * Math.PI)) * Math.sqrt(((v.m + v.M) * 9.81) / (v.m * hm))
  const hh = (v.l / 1000) * Math.cos((v.al * Math.PI) / 180),
    N = Nof(hh),
    N1 = Nof((v.l / 1000) * Math.cos(((v.al + 5) * Math.PI) / 180)),
    N2 = Nof((v.l / 1000) * Math.cos(((v.al - 5) * Math.PI) / 180))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const hs = lin(0.2 * v.l, 0.95 * v.l, 80)
    plots(g, W, H, [
      {
        curves: [{ x: hs, y: hs.map((h) => Nof(h / 1000)), color: C.orange, label: 'N(h)' }],
        opts: { xlabel: 'governor height h [mm]', ylabel: 'speed [rpm]', xr: [0.2 * v.l, 0.95 * v.l] },
        mark: [hh * 1000, N],
      },
    ])
  }
  return (
    <Lab2D
      title="Centrifugal governors: Watt and Porter"
      sub="speed against sleeve height; the stability and sensitivity of speed control"
      draw={draw}
      readout={`\\omega^2=\\dfrac{(m+M)g}{m\\,h}\\quad h=l\\cos\\alpha=${fmt(hh * 1000, 0)}\\ \\text{mm}\\quad N=${fmt(N, 1)}\\ \\text{rpm}\\quad \\dfrac{N_{(\\alpha+5)}-N_{(\\alpha-5)}}{N}=${fmt(((N2 - N1) / N) * 100, 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m"
            label={'m'}
            name="ball mass"
            def="Mass of each rotating ball."
            min={1}
            max={10}
            step={0.5}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="M"
            label={'M'}
            name="central sleeve mass (0 = Watt)"
            def="Mass of the sleeve on the spindle. It loads the arms, so the governor runs faster at the same height."
            min={0}
            max={30}
            step={1}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="l"
            label={'l'}
            name="arm length"
            def="Length of each arm, from its pivot to the ball."
            min={150}
            max={400}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="al"
            label={'\\alpha'}
            name="arm angle from axis"
            def="Angle between the arm and the spindle. It grows as the speed rises and the balls move outwards."
            min={15}
            max={70}
            step={1}
            unit="°"
          />
          <Note>
            {
              'For a Porter governor with equal arms (pivots on the axis) ω² = (m + M) g / (m h); with no sleeve mass (M = 0) it reduces to the Watt governor ω² = g/h, which is very insensitive at high speed because h ∝ 1/ω². A heavy central sleeve raises the speed range and makes the governor more sensitive in height per rpm. Sensitivity (height change per speed change) is what lets the sleeve move the throttle; the last number shows the speed band between 5° either side of the chosen arm angle.'
            }
          </Note>
        </>
      }
    />
  )
}
