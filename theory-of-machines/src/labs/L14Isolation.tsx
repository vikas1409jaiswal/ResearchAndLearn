import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L14Isolation() {
  const [v, set] = useVals({ m: 200, k: 200, z: 0.1, N: 1500, F0: 1000 })
  const wn = Math.sqrt((v.k * 1000) / v.m),
    r = (v.N * 2 * Math.PI) / 60 / wn,
    TRf = (rr: number, z: number) =>
      Math.sqrt(1 + (2 * z * rr) ** 2) / Math.sqrt((1 - rr * rr) ** 2 + (2 * z * rr) ** 2),
    TR = TRf(r, v.z)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const rs = lin(0.05, 4, 160)
    plots(g, W, H, [
      {
        curves: [0.05, 0.2, 0.5]
          .map((z, i) => ({
            x: rs,
            y: rs.map((x) => TRf(x, z)),
            color: [C.blue, C.green, C.orange][i],
            label: 'ζ = ' + z,
          }))
          .concat([{ x: rs, y: rs.map((x) => TRf(x, v.z)), color: C.red, label: 'your ζ' }]),
        opts: { xlabel: 'frequency ratio r = ω/ωn', ylabel: 'transmissibility', xr: [0.05, 4], yr: [0, 6] },
        mark: [r, TR],
      },
    ])
  }
  return (
    <Lab2D
      title="Vibration isolation and transmissibility"
      sub="a machine on springs: how much of the unbalanced force reaches the floor"
      draw={draw}
      readout={`\\omega_n=${fmt(wn, 1)}\\ \\text{rad/s}\\ (${fmt((wn * 60) / (2 * Math.PI), 0)}\\ \\text{rpm})\\quad r=${fmt(r, 2)}\\quad TR=\\dfrac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}=${fmt(TR, 3)}\\quad F_T=${fmt(TR * v.F0, 0)}\\ \\text{N}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m"
            label={'m'}
            name="machine mass"
            def="Mass supported by the springs. A heavier machine has a lower natural frequency."
            min={50}
            max={500}
            step={10}
            unit=" kg"
          />
          <Sl
            v={v}
            set={set}
            k="k"
            label={'k'}
            name="isolator stiffness"
            def="Total stiffness of the springs under the machine. Softer springs lower the natural frequency; they isolate only when the running speed is above √2 times it."
            min={10}
            max={1000}
            step={10}
            unit=" kN/m"
          />
          <Sl
            v={v}
            set={set}
            k="z"
            label={'\\zeta'}
            name="damping ratio"
            def="Damping divided by critical damping. It limits the resonance peak, but lets more force through above √2 times the natural frequency."
            min={0.01}
            max={0.5}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="running speed"
            def="Speed of the machine, which is the frequency of the unbalance force."
            min={300}
            max={3000}
            step={50}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="F0"
            label={'F_0'}
            name="unbalance force amplitude"
            def="Peak of the rotating unbalance force at the running speed."
            min={100}
            max={5000}
            step={100}
            unit=" N"
          />
          <Note>
            {
              'Transmissibility TR is the ratio of force transmitted to the floor over the force applied (or motion transmitted over base motion). All curves pass through TR = 1 at r = √2; isolation exists only for r above √2. Springs must be soft enough that the running speed is well above the natural frequency (r of 3 or more), and damping helps near resonance but slightly worsens isolation at high r. The machine passes through resonance at start-up and shutdown.'
            }
          </Note>
        </>
      }
    />
  )
}
