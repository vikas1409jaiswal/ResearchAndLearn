import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13Boost() {
  const [v, set] = useVals({ pc: 2, ec: 0.72, ic: 0.7, T1: 300 })
  const T2 = (p: number) => v.T1 * (1 + (p ** 0.2857 - 1) / v.ec),
    T3 = (p: number) => T2(p) - v.ic * (T2(p) - v.T1),
    dens = (p: number, ic: boolean) => (0.97 * p * v.T1) / (ic ? T3(p) : T2(p)),
    ps = lin(1, 4, 80),
    t2 = T2(v.pc),
    t3 = T3(v.pc),
    dr = dens(v.pc, true)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ps, y: ps.map((p) => dens(p, false)), color: C.orange, label: 'no intercooler' },
          { x: ps, y: ps.map((p) => dens(p, true)), color: C.blue, label: 'with intercooler' },
          { x: ps, y: ps, color: C.axis, label: 'ideal (isothermal)' },
        ],
        opts: { xlabel: 'compressor pressure ratio', ylabel: 'charge density ratio ρ/ρ₁', xr: [1, 4] },
        mark: [v.pc, dr],
      },
      {
        curves: [
          { x: ps, y: ps.map(T2), color: C.red, label: 'compressor outlet' },
          { x: ps, y: ps.map(T3), color: C.green, label: 'after intercooler' },
        ],
        opts: { xlabel: 'compressor pressure ratio', ylabel: 'charge temperature [K]', xr: [1, 4] },
        mark: [v.pc, t3],
      },
    ])
  }
  return (
    <Lab2D
      title="Turbocharging and intercooling"
      sub="compressor pressure ratio, outlet temperature and the charge density gain"
      draw={draw}
      readout={`T_2=T_1\\Big[1+\\dfrac{\\pi_c^{(\\gamma-1)/\\gamma}-1}{\\eta_c}\\Big]=${fmt(t2, 0)}\\ \\text{K}\\quad T_3=${fmt(t3, 0)}\\ \\text{K}\\quad \\dfrac{\\rho_3}{\\rho_1}=${fmt(dr, 2)}\\quad \\text{power gain}\\approx${fmt((dr - 1) * 100, 0)}\\%\\ (\\text{for the same }\\eta_f,\\ \\eta_v)`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="pc"
            label={'\\pi_c'}
            name="compressor pressure ratio"
            def="Air pressure after the compressor divided by the pressure before it."
            min={1}
            max={4}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="ec"
            label={'\\eta_c'}
            name="compressor isentropic efficiency"
            def="Ideal compression work divided by the actual work. A lower value means hotter, less dense air at the outlet."
            min={0.6}
            max={0.85}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="ic"
            label={'\\varepsilon_{ic}'}
            name="intercooler effectiveness"
            def="Temperature drop in the intercooler divided by the largest possible drop, down to ambient. Zero means no intercooler."
            min={0}
            max={0.9}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="T1"
            label={'T_1'}
            name="ambient temperature"
            def="Temperature of the air entering the compressor."
            min={260}
            max={330}
            step={5}
            unit=" K"
          />
          <Note>
            {
              'Compression heats the air, which cuts the density gain: at a pressure ratio of 2 and compressor efficiency 72 %, the outlet is about 390 K, so density rises only by about 1.5 times instead of 2. An intercooler (heat exchanger of effectiveness ε) removes most of it and also cuts the knock tendency, so that a higher boost can be used. Engine power is proportional to the mass of air per cycle, so it scales roughly with charge density (with a 3 % intake pressure loss included). Turbine matching and back pressure are not shown.'
            }
          </Note>
        </>
      }
    />
  )
}
