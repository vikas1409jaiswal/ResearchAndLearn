import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09CamMotion() {
  const [v, set] = useVals({ h: 20, beta: 90, rpm: 600 })
  const xs = lin(0, 1, 100),
    be = (v.beta * Math.PI) / 180,
    w = (v.rpm * 2 * Math.PI) / 60,
    hm = v.h / 1000
  const f = [
    (x: number) => (1 - Math.cos(Math.PI * x)) / 2,
    (x: number) => x - Math.sin(2 * Math.PI * x) / (2 * Math.PI),
    (x: number) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2),
  ]
  const f1 = [
    (x: number) => (Math.PI / 2) * Math.sin(Math.PI * x),
    (x: number) => 1 - Math.cos(2 * Math.PI * x),
    (x: number) => (x < 0.5 ? 4 * x : 4 * (1 - x)),
  ]
  const f2 = [
    (x: number) => ((Math.PI * Math.PI) / 2) * Math.cos(Math.PI * x),
    (x: number) => 2 * Math.PI * Math.sin(2 * Math.PI * x),
    (x: number) => (x < 0.5 ? 4 : -4),
  ]
  const vmax = (i: number) => (hm * w * [1.571, 2, 2][i]) / be,
    amax = (i: number) => (hm * w * w * [4.93, 6.28, 4][i]) / (be * be)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const cols = [C.blue, C.orange, C.green],
      nm = ['SHM', 'cycloidal', 'parabolic']
    plots(g, W, H, [
      {
        curves: [0, 1, 2].map((i) => ({
          x: xs.map((x) => x * v.beta),
          y: xs.map((x) => f[i](x) * v.h),
          color: cols[i],
          label: nm[i],
        })),
        opts: { xlabel: 'cam angle [deg]', ylabel: 'lift s [mm]', xr: [0, v.beta] },
      },
      {
        curves: [0, 1, 2].map((i) => ({
          x: xs.map((x) => x * v.beta),
          y: xs.map((x) => (f1[i](x) * hm * w) / be),
          color: cols[i],
          label: nm[i],
        })),
        opts: { xlabel: 'cam angle [deg]', ylabel: 'velocity [m/s]', xr: [0, v.beta] },
      },
      {
        curves: [0, 1, 2].map((i) => ({
          x: xs.map((x) => x * v.beta),
          y: xs.map((x) => (f2[i](x) * hm * w * w) / (be * be)),
          color: cols[i],
          label: nm[i],
        })),
        opts: { xlabel: 'cam angle [deg]', ylabel: 'acceleration [m/s²]', xr: [0, v.beta] },
      },
    ])
  }
  return (
    <Lab2D
      title="Cam follower motion programs"
      sub="simple harmonic vs cycloidal vs constant acceleration: the price of smoothness"
      draw={draw}
      readout={`v_{max}=C_v\\dfrac{h\\omega}{\\beta}:\\ ${fmt(vmax(0), 2)},\\ ${fmt(vmax(1), 2)},\\ ${fmt(vmax(2), 2)}\\ \\text{m/s}\\quad a_{max}=C_a\\dfrac{h\\omega^2}{\\beta^2}:\\ ${fmt(amax(0), 0)},\\ ${fmt(amax(1), 0)},\\ ${fmt(amax(2), 0)}\\ \\text{m/s}^2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="h"
            label={'h'}
            name="follower rise"
            def="Total distance the follower is lifted. Peak velocity and acceleration are proportional to it."
            min={5}
            max={50}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="beta"
            label={'\\beta'}
            name="rise angle"
            def="Cam rotation during which the follower rises. Halving it makes the peak acceleration four times larger."
            min={30}
            max={180}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="rpm"
            label={'N'}
            name="cam speed"
            def="Speed of the camshaft. Peak acceleration grows with its square."
            min={60}
            max={3000}
            step={60}
            unit=" rpm"
          />
          <Note>
            {
              'Three standard rise programs, in the order SHM, cycloidal, parabolic (constant acceleration). Peak velocity coefficients Cv = 1.57, 2.00, 2.00; peak acceleration coefficients Ca = 4.93, 6.28, 4.00. Parabolic has the smallest acceleration but an acceleration step (infinite jerk) at the ends and the middle; SHM has an acceleration jump at the ends if there is a dwell; cycloidal has none, so it is the smooth choice for fast cams. Acceleration varies as 1/β² and as N²: halve the rise angle and it quadruples.'
            }
          </Note>
        </>
      }
    />
  )
}
