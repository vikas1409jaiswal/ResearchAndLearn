import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L11Inverter3() {
  const [v, set] = useVals({ ma: 0.9, inj: 0 })
  const mf = 21,
    Ns = 2100,
    tri = (th: number) => {
      const u = ((((mf * th) / (2 * Math.PI)) % 1) + 1) % 1
      return 4 * Math.abs(u - 0.5) - 1
    }
  const fund = (ma: number, ij: number) => {
    let a = 0,
      b = 0
    for (let k = 0; k < Ns; k++) {
      const th = (2 * Math.PI * k) / Ns,
        rf = ma * Math.sin(th) + (ij ? (ma / 6) * Math.sin(3 * th) : 0),
        o = rf > tri(th) ? 0.5 : -0.5
      a += o * Math.cos(th)
      b += o * Math.sin(th)
    }
    return (2 / Ns) * Math.hypot(a, b)
  }
  const VLL = (ma: number, ij: number) => (Math.sqrt(3) * fund(ma, ij)) / Math.SQRT2,
    mas = lin(0.1, 1.4, 40),
    cur = VLL(v.ma, v.inj)
  const thp = lin(0, 2 * Math.PI, 400),
    refp = thp.map((t) => v.ma * Math.sin(t) + (v.inj ? (v.ma / 6) * Math.sin(3 * t) : 0)),
    carp = thp.map((t) => tri((15 * t) / 21)),
    x = thp.map((t) => (t * 180) / Math.PI)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: mas, y: mas.map((m) => VLL(m, 0)), color: C.blue, label: 'sine PWM' },
          { x: mas, y: mas.map((m) => VLL(m, 1)), color: C.orange, label: 'with 3rd harmonic' },
          { x: [0.1, 1.4], y: [0.78, 0.78], color: C.red, label: 'square wave 0.78 Vd' },
        ],
        opts: { xlabel: 'modulation index ma', ylabel: 'V_LL1 (rms) / Vd', xr: [0.1, 1.4], yr: [0, 0.85] },
        mark: [v.ma, cur],
      },
      {
        curves: [
          { x, y: refp, color: C.orange, label: 'reference' },
          { x, y: carp, color: C.axis, label: 'carrier (mf = 15)' },
        ],
        opts: { xlabel: 'angle [deg]', ylabel: 'normalised', xr: [0, 360], yr: [-1.5, 1.5] },
      },
    ])
  }
  return (
    <Lab2D
      title="Three-phase inverter: modulation index and third-harmonic injection"
      sub="sine-triangle PWM fundamental against ma, computed from the switching waveform (carrier ratio 21)"
      draw={draw}
      readout={`\\text{linear SPWM: }V_{LL1}=\\dfrac{\\sqrt3}{2\\sqrt2}m_aV_d=0.612m_aV_d\\quad \\text{now: }V_{LL1}=${fmt(cur, 3)}V_d\\ (${fmt(cur * 400, 0)}\\ \\text{V at }V_d=400\\ \\text{V})\\quad \\text{max linear }m_a=${v.inj ? '1.155' : '1.0'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="ma"
            label={'m_a'}
            name="amplitude modulation index"
            def="Peak of the sine reference divided by the peak of the triangular carrier. Above the linear limit, pulses merge."
            min={0.1}
            max={1.4}
            step={0.02}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="inj"
            label={'inj'}
            name="third-harmonic injection (0 off, 1 on)"
            def="Adds a third harmonic of one-sixth to each reference. It extends the linear range by about 15 % and cancels between lines."
            min={0}
            max={1}
            step={1}
            unit=""
          />
          <Note>
            {
              'The phase-leg fundamental of sine–triangle PWM grows in proportion to ma up to ma = 1; beyond it the pulses merge (overmodulation) and the fundamental saturates toward the square-wave value 0.78 Vd (line-to-line rms) with large low-order harmonics. Adding one-sixth of the third harmonic to each reference flattens the peaks so that ma can reach 1.155 before overmodulation, giving 15 % more output from the same dc bus: the third harmonic is common to all three phases and cancels in the line-to-line voltage and in the motor. The fundamental is computed by a Fourier analysis of the switched waveform (mf = 21).'
            }
          </Note>
        </>
      }
    />
  )
}
