import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09MagCircuit() {
  const [v, set] = useVals({ N: 500, I: 2, lc: 0.3, Ac: 4, mur: 2000, g: 1 })
  const mu0 = 4e-7 * Math.PI,
    A = v.Ac * 1e-4,
    Rc = v.lc / (mu0 * v.mur * A),
    Rg = v.g / 1000 / (mu0 * A),
    Rt = Rc + Rg,
    Phi = (v.N * v.I) / Rt,
    Bm = Phi / A,
    Lh = (v.N * v.N) / Rt,
    En = 0.5 * Lh * v.I * v.I
  const Lg = (gg: number) => (v.N * v.N) / (Rc + gg / 1000 / (mu0 * A)),
    Bg = (gg: number) => (v.N * v.I) / (Rc + gg / 1000 / (mu0 * A)) / A,
    gs = lin(0, 5, 100)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: gs, y: gs.map((x) => Lg(x) * 1000), color: C.orange, label: 'L [mH]' }],
        opts: { xlabel: 'air gap g [mm]', ylabel: 'inductance [mH]', xr: [0, 5] },
        mark: [v.g, Lh * 1000],
      },
      {
        curves: [
          { x: gs, y: gs.map(Bg), color: C.blue, label: 'B [T]' },
          { x: [0, 5], y: [1.5, 1.5], color: C.red, label: 'iron saturation ≈ 1.5 T' },
        ],
        opts: { xlabel: 'air gap g [mm]', ylabel: 'flux density [T]', xr: [0, 5], yr: [0, 2.5] },
        mark: [v.g, Bm],
      },
    ])
  }
  return (
    <Lab2D
      title="Magnetic circuit with an air gap"
      sub="reluctances in series: the gap dominates inductance, flux and stored energy"
      draw={draw}
      readout={`\\mathcal R_c=\\dfrac{l_c}{\\mu_0\\mu_rA}=${fmt(Rc / 1000, 1)}\\ \\text{kA/Wb}\\quad \\mathcal R_g=\\dfrac g{\\mu_0A}=${fmt(Rg / 1000, 1)}\\ \\text{kA/Wb}\\quad \\Phi=\\dfrac{NI}{\\mathcal R}=${fmt(Phi * 1e6, 0)}\\ \\mu\\text{Wb}\\quad B=${fmt(Bm, 3)}\\ \\text{T}\\quad L=\\dfrac{N^2}{\\mathcal R}=${fmt(Lh * 1000, 1)}\\ \\text{mH}\\quad W=${fmt(En, 3)}\\ \\text{J}${Bm > 1.5 ? '\\\\ \\\\text{(core saturates)}' : ''}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="turns"
            def="Number of times the winding goes round the core. Inductance grows with its square."
            min={100}
            max={2000}
            step={50}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="I"
            label={'I'}
            name="current"
            def="Current in the winding. Turns times current is the magnetomotive force that drives the flux."
            min={0.1}
            max={10}
            step={0.1}
            unit=" A"
          />
          <Sl
            v={v}
            set={set}
            k="lc"
            label={'l_c'}
            name="mean core length"
            def="Average length of the flux path through the iron. A longer path has more reluctance."
            min={0.1}
            max={0.8}
            step={0.01}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="Ac"
            label={'A'}
            name="core cross-section"
            def="Area of the core that the flux passes through. A larger area lowers the reluctance of both core and gap."
            min={1}
            max={20}
            step={0.5}
            unit=" cm²"
          />
          <Sl
            v={v}
            set={set}
            k="mur"
            label={'\\mu_r'}
            name="core relative permeability"
            def="Permeability of the core material divided by that of free space. The higher it is, the more the air gap dominates."
            min={100}
            max={10000}
            step={100}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="g"
            label={'g'}
            name="air gap"
            def="Length of the break in the core. A small gap can have more reluctance than the whole iron path."
            min={0}
            max={5}
            step={0.1}
            unit=" mm"
          />
          <Note>
            {
              'The magnetic circuit law is the analogue of Ohm’s: magnetomotive force NI = flux × reluctance, with R = l/(μ A). A thin air gap has a reluctance that matches a long iron path because μr is in the thousands: 1 mm of gap equals 2 m of iron of μr = 2000, so even a small gap sets the inductance, linearises the circuit and stores most of the energy (which is why inductors and flyback transformers are gapped). The price is a lower inductance for the same turns. Linear model: the core B-H curve saturates at about 1.5 T, flagged in the readout.'
            }
          </Note>
        </>
      }
    />
  )
}
