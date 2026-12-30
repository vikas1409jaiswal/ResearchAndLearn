import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { pmul, stepInfo, tfSim } from '../lib/tf'
import { fmt, useVals } from '@shared/vals'

export default function L14Modeling() {
  const [v, set] = useVals({ mode: 'msd', m: 1, b: 0.8, k: 4, Ra: 2, La: 0.01, J: 0.02, Bf: 0.005, Kt: 0.2 })
  const sys = useMemo(() => {
    if (v.mode === 'msd') return { num: [1], den: [v.m, v.b, v.k], fv: 1 / v.k }
    const den = pmul([v.La, v.Ra], [v.J, v.Bf])
    den[2] += v.Kt * v.Kt
    return { num: [v.Kt], den, fv: v.Kt / den[2] }
  }, [v])
  const T = v.mode === 'msd' ? 12 : 1.2
  const r = useMemo(() => tfSim(sys.num, sys.den, () => 1, T, T / 3000, 3), [sys, T])
  const info = stepInfo(r.t, r.y, sys.fv)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 62, y: 24, w: W - 84, h: H - 74 },
      [
        {
          x: r.t,
          y: r.y,
          color: C.blue,
          label:
            v.mode === 'msd'
              ? 'displacement x(t) [m] for a unit force step'
              : 'motor speed ω(t) [rad/s] for a 1 V step',
        },
        { x: [0, T], y: [sys.fv, sys.fv], color: C.green, dash: [5, 4], label: 'final value' },
      ],
      { xlabel: 't [s]' },
    )
  }
  const wn = Math.sqrt(sys.den[2] / sys.den[0]),
    zeta = sys.den[1] / (2 * Math.sqrt(sys.den[0] * sys.den[2]))
  return (
    <Lab2D
      title="Mathematical modelling: mechanical and electromechanical systems"
      sub="physical laws → differential equation → transfer function"
      draw={draw}
      readout={
        v.mode === 'msd'
          ? `\\frac{X(s)}{F(s)}=\\frac{1}{ms^2+bs+k}\\quad \\omega_n=${fmt(wn)}\\ \\text{rad/s},\\ \\zeta=${fmt(zeta, 2)}\\quad \\text{analog RLC: }L=m,\\ R=b,\\ C=1/k\\quad M_p=${fmt(info.os, 1)}\\%`
          : `\\frac{\\Omega(s)}{V_a(s)}=\\frac{K_t}{(L_as+R_a)(Js+B)+K_t^2}\\quad \\tau_e=\\tfrac{L_a}{R_a}=${fmt((v.La / v.Ra) * 1000, 1)}\\ \\text{ms}\\quad \\omega_{ss}=${fmt(sys.fv, 2)}\\ \\text{rad/s}\\quad \\tau_m\\approx${fmt(sys.den[0] === 0 ? 0 : ((v.J * v.Ra) / (v.Ra * v.Bf + v.Kt * v.Kt)) * 1000, 0)}\\ \\text{ms}`
      }
      controls={
        <>
          <Choice
            label="Physical system"
            value={v.mode}
            options={[
              ['msd', 'mass–spring–damper'],
              ['motor', 'armature-controlled DC motor'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          {v.mode === 'msd' ? (
            <>
              <Slider
                label="m"
                name="mass"
                def="Mass of the body."
                value={v.m}
                min={0.2}
                max={5}
                step={0.1}
                unit=" kg"
                onChange={(x) => set('m', x)}
              />
              <Slider
                label="b"
                name="damper"
                def="Viscous damping coefficient."
                value={v.b}
                min={0}
                max={8}
                step={0.1}
                unit=" N·s/m"
                onChange={(x) => set('b', x)}
              />
              <Slider
                label="k"
                name="spring"
                def="Spring stiffness."
                value={v.k}
                min={0.5}
                max={20}
                step={0.5}
                unit=" N/m"
                onChange={(x) => set('k', x)}
              />
            </>
          ) : (
            <>
              <Slider
                label="R_a"
                name="armature resistance"
                def="Resistance of the armature winding."
                value={v.Ra}
                min={0.5}
                max={10}
                step={0.1}
                unit=" Ω"
                onChange={(x) => set('Ra', x)}
              />
              <Slider
                label="L_a"
                name="armature inductance"
                def="Inductance of the armature winding (usually small)."
                value={v.La}
                min={0.001}
                max={0.1}
                step={0.001}
                unit=" H"
                onChange={(x) => set('La', x)}
              />
              <Slider
                label="J"
                name="rotor inertia"
                def="Moment of inertia of rotor plus load."
                value={v.J}
                min={0.005}
                max={0.2}
                step={0.005}
                unit=" kg·m²"
                onChange={(x) => set('J', x)}
              />
              <Slider
                label="B"
                name="viscous friction"
                def="Friction torque per rad/s."
                value={v.Bf}
                min={0.001}
                max={0.1}
                step={0.001}
                unit=""
                onChange={(x) => set('Bf', x)}
              />
              <Slider
                label="K_t"
                name="motor constant"
                def="Torque constant K_t (equal to the back-EMF constant K_b in SI units)."
                value={v.Kt}
                min={0.05}
                max={0.6}
                step={0.01}
                unit=" N·m/A"
                onChange={(x) => set('Kt', x)}
              />
            </>
          )}
          <Note>
            Mechanical translation, rotation and electrical circuits all give the same second-order equation —
            force–voltage analogy: m ↔ L, b ↔ R, k ↔ 1/C, x ↔ charge. The motor couples an electrical equation
            (V = R i + L di/dt + K_b ω) to a mechanical one (J dω/dt = K_t i − B ω); the back-EMF is a
            built-in feedback loop that adds electrical damping K_t²/R_a.
          </Note>
        </>
      }
    />
  )
}
