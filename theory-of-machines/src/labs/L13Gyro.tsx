import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13Gyro() {
  const [v, set] = useVals({ m: 10, r: 0.2, N: 3000, wp: 0.2 })
  const I = 0.5 * v.m * v.r * v.r,
    w = (v.N * 2 * Math.PI) / 60,
    C0 = I * w * v.wp
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ws = lin(0.01, 1, 60)
    plots(g, W, H, [
      {
        curves: [{ x: ws, y: ws.map((p) => I * w * p), color: C.orange, label: 'C vs ωp' }],
        opts: { xlabel: 'precession rate ωp [rad/s]', ylabel: 'gyroscopic couple [N·m]', xr: [0.01, 1] },
        mark: [v.wp, C0],
      },
      {
        curves: [
          {
            x: lin(500, 10000, 60),
            y: lin(500, 10000, 60).map((n) => I * ((n * 2 * Math.PI) / 60) * v.wp),
            color: C.blue,
            label: 'C vs N',
          },
        ],
        opts: { xlabel: 'spin speed N [rpm]', ylabel: 'gyroscopic couple [N·m]', xr: [500, 10000] },
        mark: [v.N, C0],
      },
    ])
  }
  return (
    <Lab2D
      title="Gyroscopic couple"
      sub="C = I ω ω_p: the reaction a spinning rotor exerts when turned"
      draw={draw}
      readout={`I=\\tfrac12mr^2=${fmt(I, 4)}\\ \\text{kg·m}^2\\quad \\omega=${fmt(w, 1)}\\ \\text{rad/s}\\quad C=I\\omega\\omega_p=${fmt(C0, 2)}\\ \\text{N·m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m"
            label={'m'}
            name="rotor mass"
            def="Mass of the spinning rotor, taken as a solid disc."
            min={1}
            max={50}
            step={1}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="r"
            label={'r'}
            name="rotor radius (disc)"
            def="Outer radius of the disc. Its moment of inertia grows with the square of this."
            min={0.05}
            max={0.5}
            step={0.01}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="spin speed"
            def="Speed of the rotor about its own axis."
            min={500}
            max={10000}
            step={250}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="wp"
            label={'\\omega_p'}
            name="precession rate"
            def="Rate at which the spin axis itself is turned, for example by a ship changing course."
            min={0.01}
            max={1}
            step={0.01}
            unit=" rad/s"
          />
          <Note>
            {
              'A rotor spinning with angular momentum Iω that is forced to turn about a perpendicular axis at rate ωp develops a reaction couple C = I ω ωp about the third axis (right-hand rule: the spin vector tries to line up with the precession vector). It is why a ship with a turbine rotor pitches when turning, why aircraft engines load their bearings in a manoeuvre, and how a gyro-compass works. It is linear in each of I, ω and ωp.'
            }
          </Note>
        </>
      }
    />
  )
}
