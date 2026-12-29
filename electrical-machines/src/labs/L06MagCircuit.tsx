import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

const mu0 = 4e-7 * Math.PI
export default function L06MagCircuit() {
  const [v, set] = useVals({ I: 2, g: 1, lc: 40, Bs: 1.8 })
  const N = 500,
    A = 10e-4,
    H0 = 250 // A/m: knee of the iron
  const Hof = (B: number) => H0 * Math.atanh(Math.min(B / v.Bs, 0.999999)),
    Bof = (H: number) => v.Bs * Math.tanh(H / H0)
  const g = v.g / 1000,
    lc = v.lc / 100,
    NI = N * v.I
  // solve NI = H(B) lc + B g/mu0 for B (monotone) by bisection
  let lo = 0,
    hi = v.Bs * 0.999999
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2
    if (Hof(m) * lc + (m * g) / mu0 > NI) hi = m
    else lo = m
  }
  const B = (lo + hi) / 2,
    H = Hof(B),
    phi = B * A,
    Lh = (N * phi) / v.I
  const mur = B / (mu0 * H),
    Rcore = (H * lc) / phi,
    Rgap = (B * g) / mu0 / phi
  const Hs = lin(0, 6000, 200)
  const draw = (gx: CanvasRenderingContext2D, W: number, Hh: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, W, Hh)
    const { X, Y } = plotBox(
      gx,
      { x: 70, y: 24, w: W - 110, h: Hh - 80 },
      [
        { x: Hs, y: Hs.map(Bof), color: C.blue, label: 'B–H of the core' },
        {
          x: Hs,
          y: Hs.map((h) => Math.max(0, (mu0 * (NI - h * lc)) / Math.max(g, 1e-6))),
          color: C.orange,
          label: 'load line (gap)',
        },
      ],
      { xlabel: 'H in the core [A/m]', ylabel: 'B [T]', xr: [0, 6000], yr: [0, 2] },
    )
    gx.fillStyle = C.green
    gx.beginPath()
    gx.arc(X(H), Y(B), 7, 0, 7)
    gx.fill()
    text(gx, `B = ${B.toFixed(2)} T`, X(H) + 10, Y(B) + 16, C.green, 12)
  }
  return (
    <Lab2D
      title="Magnetic circuit with an air gap"
      sub="NI = H_c l_c + H_g g — graphical solution on the B–H curve"
      draw={draw}
      readout={`\\mathcal F=NI=${fmt(NI, 0)}\\ \\text{A·t}\\quad B=${fmt(B, 2)}\\ \\text{T}\\quad \\Phi=${fmt(phi * 1000, 2)}\\ \\text{mWb}\\quad \\mu_r=${fmt(mur, 0)}\\quad \\mathcal R_{core}=${fmt(Rcore / 1000, 1)},\\ \\mathcal R_{gap}=${fmt(Rgap / 1000, 1)}\\ \\text{kA·t/Wb}\\quad L=${fmt(Lh * 1000, 1)}\\ \\text{mH}`}
      controls={
        <>
          <Slider
            label="I"
            name="coil current"
            def="Current in the N = 500 turn coil."
            value={v.I}
            min={0.1}
            max={10}
            step={0.1}
            unit=" A"
            onChange={(x) => set('I', x)}
          />
          <Slider
            label="g"
            name="air gap"
            def="Length of the air gap in the magnetic path."
            value={v.g}
            min={0}
            max={5}
            step={0.1}
            unit=" mm"
            onChange={(x) => set('g', x)}
          />
          <Slider
            label="l_c"
            name="core path length"
            def="Mean length of the iron path."
            value={v.lc}
            min={10}
            max={100}
            step={5}
            unit=" cm"
            onChange={(x) => set('lc', x)}
          />
          <Slider
            label="B_s"
            name="saturation flux density"
            def="Flux density at which the iron saturates."
            value={v.Bs}
            min={1.2}
            max={2}
            step={0.05}
            unit=" T"
            onChange={(x) => set('Bs', x)}
          />
          <Note>
            The magnetomotive force NI is shared between iron and gap like voltage in a series circuit with
            reluctances. A gap needs a large share of the mmf — and linearises the circuit — because μ₀ ≪ μ.
            As the iron saturates its reluctance rises sharply and flux stops growing with current: inductance
            L = NΦ/I falls. Real machines have small gaps for exactly this reason: a smaller mmf for the same
            flux.
          </Note>
        </>
      }
    />
  )
}
