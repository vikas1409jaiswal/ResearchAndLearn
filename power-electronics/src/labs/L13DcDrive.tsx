import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13DcDrive() {
  const [v, set] = useVals({ Vd: 240, D: 0.8, Ra: 0.5, Ke: 1, TL: 20 })
  const Va = v.D * v.Vd,
    w = (Va - (v.Ra * v.TL) / v.Ke) / v.Ke,
    Ia = v.TL / v.Ke,
    rpm = (w * 60) / (2 * Math.PI),
    Pout = Math.max(0, w) * v.TL,
    Pin = Va * Ia,
    eta = Pin > 0 ? (100 * Pout) / Pin : 0,
    Ts = lin(0, 120, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const wl = (d: number) => Ts.map((T) => Math.max(0, (d * v.Vd - (v.Ra * T) / v.Ke) / v.Ke))
    plots(g, W, H, [
      {
        curves: [
          { x: Ts, y: wl(1), color: C.green, label: 'D = 1' },
          { x: Ts, y: wl(v.D), color: C.orange, label: 'D = ' + v.D.toFixed(2) },
          { x: Ts, y: wl(v.D / 2), color: C.blue, label: 'D/2' },
        ],
        opts: { xlabel: 'torque T [N·m]', ylabel: 'speed ω [rad/s]', xr: [0, 120] },
        mark: [v.TL, Math.max(0, w)],
      },
    ])
  }
  return (
    <Lab2D
      title="DC motor drive fed by a chopper"
      sub="armature voltage D·Vd sets the speed; torque sets the current"
      draw={draw}
      readout={`V_a=DV_d=${fmt(Va, 0)}\\ \\text{V}\\quad I_a=\\dfrac{T}{K_t}=${fmt(Ia, 1)}\\ \\text{A}\\quad \\omega=\\dfrac{V_a-R_aI_a}{K_e}=${fmt(w, 1)}\\ \\text{rad/s}\\ (${fmt(rpm, 0)}\\ \\text{rpm})\\quad \\eta=${fmt(eta, 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vd"
            label={'V_d'}
            name="dc supply"
            def="Dc voltage that feeds the chopper."
            min={100}
            max={400}
            step={10}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="D"
            label={'D'}
            name="duty ratio"
            def="Fraction of each period for which the chopper is on. The armature voltage is this times the supply."
            min={0.1}
            max={1}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="Ra"
            label={'R_a'}
            name="armature resistance"
            def="Resistance of the armature winding. It makes the speed fall as the load rises."
            min={0.2}
            max={2}
            step={0.05}
            unit=" Ω"
          />
          <Sl
            v={v}
            set={set}
            k="Ke"
            label={'K_e'}
            name="motor constant (Ke = Kt)"
            def="Back emf per unit of speed. In SI units it equals the torque per ampere."
            min={0.5}
            max={2}
            step={0.05}
            unit=" V·s/rad"
          />
          <Sl
            v={v}
            set={set}
            k="TL"
            label={'T_L'}
            name="load torque"
            def="Torque demanded by the load. It sets the armature current."
            min={0}
            max={100}
            step={2}
            unit=" N·m"
          />
          <Note>
            {
              'The chopper (buck converter) produces an average armature voltage D Vd. The motor equations Va = Ke ω + Ra Ia and T = Kt Ia give parallel speed–torque lines that shift with D: speed control is smooth and nearly lossless in the converter (unlike a series resistor). The speed falls with load by Ra T/Ke² (the droop). A current limit protects the motor and switch at start-up and stall. A two-switch (half-bridge) arrangement lets the average voltage reverse and the motor regenerate on braking, returning energy to the supply.'
            }
          </Note>
        </>
      }
    />
  )
}
