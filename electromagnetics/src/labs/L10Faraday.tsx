import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Faraday() {
  const [v, set] = useVals({ N: 100, B: 0.5, A: 100, f: 50 })
  const w = 2 * Math.PI * v.f,
    Ar = v.A * 1e-4,
    Em = v.N * v.B * Ar * w,
    T = 1 / v.f,
    ts = lin(0, 2 * T, 200),
    lam = (t: number) => v.N * v.B * Ar * Math.cos(w * t),
    emf = (t: number) => Em * Math.sin(w * t)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ts.map((t) => t * 1000), y: ts.map(lam), color: C.blue, label: 'flux linkage [Wb-turns]' },
        ],
        opts: { xlabel: 'time [ms]', ylabel: 'λ = NΦ [Wb-turns]', xr: [0, 2000 * T] },
      },
      {
        curves: [{ x: ts.map((t) => t * 1000), y: ts.map(emf), color: C.orange, label: 'emf [V]' }],
        opts: { xlabel: 'time [ms]', ylabel: 'emf [V]', xr: [0, 2000 * T] },
      },
    ])
  }
  return (
    <Lab2D
      title="Faraday’s law: a coil rotating in a magnetic field"
      sub="flux linkage and the induced emf of an elementary alternator"
      draw={draw}
      readout={`\\text{emf}=-N\\dfrac{d\\Phi}{dt}=NBA\\omega\\sin\\omega t\\quad E_{max}=${fmt(Em, 1)}\\ \\text{V}\\quad E_{rms}=${fmt(Em / Math.SQRT2, 1)}\\ \\text{V}\\quad \\omega=${fmt(w, 1)}\\ \\text{rad/s}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="turns"
            def="Number of turns of the rotating coil. Each turn adds its own emf, so the total is proportional to it."
            min={10}
            max={500}
            step={10}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="B"
            label={'B'}
            name="flux density"
            def="Strength of the uniform magnetic field in which the coil turns."
            min={0.1}
            max={1.5}
            step={0.05}
            unit=" T"
          />
          <Sl
            v={v}
            set={set}
            k="A"
            label={'A'}
            name="coil area"
            def="Area enclosed by one turn of the coil. It sets the largest flux through the coil."
            min={10}
            max={500}
            step={10}
            unit=" cm²"
          />
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="rotation frequency"
            def="Revolutions of the coil each second. It is also the frequency of the emf, and the peak emf is proportional to it."
            min={10}
            max={100}
            step={5}
            unit=" Hz"
          />
          <Note>
            {
              'Faraday’s law says the emf around a closed loop equals the negative rate of change of the flux linking it; the minus sign (Lenz’s law) means the induced current opposes the change. For a coil of N turns and area A turning in a uniform field B, the flux is NBA cos ωt and the emf is NBA ω sin ωt: a sinusoid whose peak is proportional to turns, field, area and frequency, and which is largest when the flux is zero (the coil plane parallel to B). A commutator or slip rings turn this into dc or ac. The same law covers transformer emf (changing B) and motional emf (moving conductor).'
            }
          </Note>
        </>
      }
    />
  )
}
