import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L05DiodeFilter() {
  const [v, set] = useVals({ Vm: 325, C: 1000, R: 100 })
  const f = 50,
    N = 2000,
    dt = 1 / (f * N),
    tau = v.R * v.C * 1e-6,
    Cf = v.C * 1e-6
  let vo = 0
  const ts: number[] = [],
    vs: number[] = [],
    vos: number[] = [],
    is: number[] = []
  let vmax = 0,
    vmin = 1e9,
    ion = -1,
    ipk = 0
  for (let k = 0; k < 12 * N; k++) {
    const t = k * dt,
      a = Math.abs(v.Vm * Math.sin(2 * Math.PI * f * t)),
      a0 = Math.abs(v.Vm * Math.sin(2 * Math.PI * f * (t - dt)))
    let ic = 0
    if (a >= vo) {
      ic = (Cf * (a - a0)) / dt + a / v.R
      vo = a
    } else vo *= Math.exp(-dt / tau)
    if (k >= 10 * N) {
      const kk = k - 10 * N
      if (kk % 8 === 0) {
        ts.push(kk * dt * 1000)
        vs.push(a)
        vos.push(vo)
        is.push(ic)
      }
      vmax = Math.max(vmax, vo)
      vmin = Math.min(vmin, vo)
      ipk = Math.max(ipk, ic)
      if (ic > 0.0001 && ion < 0) ion = kk * dt * 1000
    }
  }
  const Vavg = (vmax + vmin) / 2,
    rip = vmax - vmin,
    Io = Vavg / v.R,
    estRip = Io / (2 * f * Cf)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ts, y: vs, color: C.blue, label: '|vs|' },
          { x: ts, y: vos, color: C.orange, label: 'output voltage' },
        ],
        opts: { xlabel: 'time [ms]', ylabel: 'voltage [V]', xr: [0, 20], yr: [0, v.Vm * 1.1] },
      },
      {
        curves: [{ x: ts, y: is, color: C.red, label: 'rectified source current [A]' }],
        opts: { xlabel: 'time [ms]', ylabel: 'current [A]', xr: [0, 20] },
        mark: [ion, 0],
      },
    ])
  }
  return (
    <Lab2D
      title="Single-phase diode bridge with capacitor filter"
      sub="ripple, conduction angle and the narrow current pulses that spoil the power factor"
      draw={draw}
      readout={`V_o\\approx${fmt(Vavg, 0)}\\ \\text{V}\\quad \\Delta V_{pp}=${fmt(rip, 1)}\\ \\text{V}\\ (\\text{estimate }I_o/2fC=${fmt(estRip, 1)})\\quad I_o=${fmt(Io, 2)}\\ \\text{A}\\quad \\hat I_{source}=${fmt(ipk, 1)}\\ \\text{A}\\quad \\dfrac{\\hat I}{I_o}=${fmt(ipk / Io, 1)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vm"
            label={'V_m'}
            name="supply peak voltage"
            def="Peak of the ac supply. The capacitor charges almost to this value."
            min={100}
            max={400}
            step={5}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="C"
            label={'C'}
            name="filter capacitor"
            def="Capacitance across the load. A larger one reduces the ripple but makes the current pulses narrower and taller."
            min={100}
            max={4700}
            step={100}
            unit=" µF"
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label={'R'}
            name="load resistance"
            def="Resistance of the dc load. A lower one draws more current and discharges the capacitor further."
            min={20}
            max={500}
            step={10}
            unit=" Ω"
          />
          <Note>
            {
              'The capacitor holds the output near the peak and is recharged only for a short interval near each voltage peak, so the diodes carry narrow, tall current pulses (peak many times the dc current): poor power factor (about 0.5 to 0.7) and high harmonic distortion. The ripple is estimated by ΔV = Io/(2 f C) for a full-wave rectifier. A bigger C lowers the ripple but makes the pulses narrower and taller, which is why practical designs add line inductance or active power-factor correction. Ideal source and diodes; steady state after 10 cycles.'
            }
          </Note>
        </>
      }
    />
  )
}
