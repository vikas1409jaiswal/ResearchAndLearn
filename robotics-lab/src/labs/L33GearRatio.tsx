import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, plotBox } from '@shared/draw'

export default function L33GearRatio() {
  const [v, set] = useVals({ Jm: 0.0002, JL: 0.5, tau: 1.5, wm: 400, n: 20 })
  const Jm = v.Jm,
    ns: number[] = [],
    al: number[] = [],
    wl: number[] = [],
    tl: number[] = []
  for (let i = 0; i <= 200; i++) {
    const n = 1 + (i / 200) * 199
    ns.push(n)
    al.push((v.tau * n) / (n * n * Jm + v.JL))
    wl.push(v.wm / n)
    tl.push(v.tau * n)
  }
  const nopt = Math.sqrt(v.JL / Jm),
    refl = v.JL / (v.n * v.n),
    ratio = refl / Jm
  const aL = (v.tau * v.n) / (v.n * v.n * Jm + v.JL)
  const aopt = (v.tau * nopt) / (2 * v.JL)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const m = 58,
      hh = (h - 3 * 30) / 2
    plotBox(
      g,
      { x: m, y: 20, w: w - m - 16, h: hh },
      [
        { x: ns, y: al, color: C.blue, label: 'load acceleration α_L [rad/s²]' },
        { x: [v.n], y: [aL], color: C.orange, label: 'your n' },
        { x: [Math.min(nopt, 200)], y: [aopt], color: C.green, label: 'optimum' },
      ],
      { xlabel: 'gear ratio n' },
    )
    plotBox(
      g,
      { x: m, y: 20 + hh + 44, w: w - m - 16, h: hh },
      [
        { x: ns, y: wl, color: C.green, label: 'max load speed ω_L [rad/s]' },
        { x: ns, y: tl.map((t) => t / 10), color: C.red, dash: [5, 4], label: 'load torque τ n /10 [N·m]' },
      ],
      { xlabel: 'gear ratio n' },
    )
  }
  return (
    <Lab2D
      title="Gear reduction: reflected inertia and the optimal ratio"
      sub="J_eff = J_m + J_L / n²"
      draw={draw}
      readout={`J_{refl}=\\frac{J_L}{n^2}=${num(refl, 5)}\\ \\text{kg m}^2\\ (${num(ratio, 1)}\\times J_m)\\qquad \\alpha_L=\\frac{n\\tau_m}{n^2J_m+J_L}=${num(aL, 1)}\\ \\text{rad/s}^2\\qquad n_{opt}=\\sqrt{J_L/J_m}=${num(nopt, 1)}`}
      controls={
        <>
          <Slider
            label="J_m"
            name="motor inertia"
            def="Rotor inertia of the motor, in kg·m²."
            value={v.Jm}
            min={0.00005}
            max={0.002}
            step={0.00005}
            unit=""
            onChange={(x) => set('Jm', x)}
          />
          <Slider
            label="J_L"
            name="load inertia"
            def="Inertia of the link plus payload about the joint axis."
            value={v.JL}
            min={0.05}
            max={3}
            step={0.05}
            unit=""
            onChange={(x) => set('JL', x)}
          />
          <Slider
            label="\tau_m"
            name="motor torque"
            def="Peak motor torque available at the shaft."
            value={v.tau}
            min={0.1}
            max={5}
            step={0.1}
            unit=" N·m"
            onChange={(x) => set('tau', x)}
          />
          <Slider
            label="\omega_m"
            name="motor top speed"
            def="Maximum motor shaft speed."
            value={v.wm}
            min={50}
            max={1000}
            unit=" rad/s"
            onChange={(x) => set('wm', x)}
          />
          <Slider
            label="n"
            name="gear ratio"
            def="Motor turns per load turn. Torque is multiplied by n, speed divided by n, inertia seen by the motor divided by n²."
            value={v.n}
            min={1}
            max={200}
            step={1}
            unit=""
            onChange={(x) => set('n', x)}
          />
          <Note>
            The load acceleration peaks at n = √(J_L/J_m), where the reflected load inertia equals the motor's
            own inertia (impedance matching). A much larger n gives more torque but wastes it accelerating the
            rotor.
          </Note>
        </>
      }
    />
  )
}
