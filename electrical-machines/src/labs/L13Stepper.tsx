import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13Stepper() {
  const [v, set] = useVals({ m: 4, Nr: 50, f: 200, z: 0.35 })
  const step = 360 / (v.m * v.Nr),
    rpm = (60 * v.f * step) / 360
  const wn = 2 * Math.PI * 40,
    zeta = v.z
  // response of the rotor angle (in units of one step) to one step: 2nd-order underdamped
  const resp = (t: number) => {
    if (t < 0) return 0
    if (zeta === 1) return 1 - Math.exp(-wn * t) * (1 + wn * t) // critical damping
    const wd = wn * Math.sqrt(1 - zeta * zeta)
    return (
      1 -
      Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t))
    )
  }
  const T = 1 / v.f,
    nSteps = 8
  const ts = lin(0, nSteps * T + 0.04, 400)
  const th = ts.map((t) => {
    let s = 0
    for (let k = 0; k < nSteps; k++) s += resp(t - k * T)
    return s
  })
  const cmd = ts.map((t) => Math.min(nSteps, Math.floor(t / T) + 1))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = 130,
      cy = H / 2 - 10,
      R = 90,
      tt = (t * 0.6) % (nSteps * T + 0.04),
      idx = Math.min(ts.length - 1, Math.floor((tt / (nSteps * T + 0.04)) * ts.length))
    const ang = th[idx] * 0.25 // each step drawn as 0.25 rad so it is visible (true step is much smaller)
    g.strokeStyle = C.axis
    g.lineWidth = 2
    g.beginPath()
    g.arc(cx, cy, R, 0, 7)
    g.stroke()
    for (let k = 0; k < v.m * 2; k++) {
      const a = (k * Math.PI) / v.m,
        act = Math.floor(th[idx] % v.m) === k % v.m
      g.fillStyle = act ? C.orange : '#2b3a5c'
      g.beginPath()
      g.arc(cx + (R + 12) * Math.cos(a), cy + (R + 12) * Math.sin(a), 9, 0, 7)
      g.fill()
    }
    g.strokeStyle = C.blue
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(cx - 60 * Math.cos(ang), cy - 60 * Math.sin(ang))
    g.lineTo(cx + 60 * Math.cos(ang), cy + 60 * Math.sin(ang))
    g.stroke()
    text(g, `step angle ${step.toFixed(2)}°`, cx - 50, cy + R + 40, C.text, 12)
    plotBox(
      g,
      { x: 300, y: 24, w: W - 340, h: H - 80 },
      [
        { x: ts, y: cmd, color: C.axis, label: 'commanded (steps)' },
        { x: ts, y: th, color: C.green, label: 'rotor angle (steps)' },
      ],
      { xlabel: 'time [s]', xr: [0, nSteps * T + 0.04] },
    )
  }
  return (
    <Lab2D
      title="Stepper motor"
      sub="step angle, stepping rate and the ringing of each step"
      animate
      draw={draw}
      readout={`\\theta_{step}=\\dfrac{360^\\circ}{m\\,N_r}=${fmt(step, 2)}^\\circ\\quad N=\\dfrac{60f\\theta_{step}}{360}=${fmt(rpm, 1)}\\ \\text{rpm}\\quad \\text{resolution}=${fmt(v.m * v.Nr, 0)}\\ \\text{steps/rev}`}
      controls={
        <>
          <Slider
            label="m"
            name="phases"
            def="Number of stator phases."
            value={v.m}
            min={2}
            max={5}
            step={1}
            unit=""
            onChange={(x) => set('m', x)}
          />
          <Slider
            label="N_r"
            name="rotor teeth"
            def="Number of rotor teeth (variable-reluctance type)."
            value={v.Nr}
            min={4}
            max={100}
            step={1}
            unit=""
            onChange={(x) => set('Nr', x)}
          />
          <Slider
            label="f"
            name="step rate"
            def="Pulses per second applied to the driver."
            value={v.f}
            min={20}
            max={500}
            step={10}
            unit=" Hz"
            onChange={(x) => set('f', x)}
          />
          <Slider
            label="\zeta"
            name="damping"
            def="Damping ratio of the rotor–load mechanical system."
            value={v.z}
            min={0.1}
            max={1}
            step={0.05}
            unit=""
            onChange={(x) => set('z', x)}
          />
          <Note>
            Energising the phases in sequence pulls the nearest rotor teeth into alignment with the energised
            stator poles, one step per pulse; the rotor moves 360°/(m·N_r) each time, with no feedback needed
            (open-loop position control). Speed is proportional to pulse rate. Each step is a damped
            oscillation: if pulses arrive before the ringing dies down the motor can lose steps, which is why
            stepping rate must be limited or ramped, and why damping matters.
          </Note>
        </>
      }
    />
  )
}
