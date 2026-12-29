import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

const gam = 1.4
const theta = (M: number, b: number) =>
  Math.atan(((2 / Math.tan(b)) * (M * M * Math.sin(b) ** 2 - 1)) / (M * M * (gam + Math.cos(2 * b)) + 2))
export default function L20ObliqueShock() {
  const [v, set] = useVals({ M: 2.5, d: 15 })
  const mu = Math.asin(1 / v.M),
    betas: number[] = [],
    th: number[] = []
  for (let i = 0; i <= 200; i++) {
    const b = mu + (i / 200) * (Math.PI / 2 - mu)
    betas.push((b * 180) / Math.PI)
    th.push((theta(v.M, b) * 180) / Math.PI)
  }
  const tmax = Math.max(...th),
    iMax = th.indexOf(tmax)
  const d = v.d,
    ok = d <= tmax && d > 0
  let bw = NaN,
    bs = NaN
  if (ok) {
    for (let i = 0; i < iMax; i++)
      if (th[i] <= d && th[i + 1] >= d)
        bw = betas[i] + ((d - th[i]) / (th[i + 1] - th[i])) * (betas[i + 1] - betas[i])
    for (let i = iMax; i < th.length - 1; i++)
      if (th[i] >= d && th[i + 1] <= d)
        bs = betas[i] + ((th[i] - d) / (th[i] - th[i + 1])) * (betas[i + 1] - betas[i])
  }
  const props = (bDeg: number) => {
    const b = (bDeg * Math.PI) / 180,
      Mn = v.M * Math.sin(b),
      M2 =
        Math.sqrt(((gam - 1) * Mn * Mn + 2) / (2 * gam * Mn * Mn - (gam - 1))) /
        Math.sin(b - (d * Math.PI) / 180),
      p = 1 + ((2 * gam) / (gam + 1)) * (Mn * Mn - 1),
      rho = ((gam + 1) * Mn * Mn) / ((gam - 1) * Mn * Mn + 2)
    return {
      M2,
      p,
      T: p / rho,
      pt:
        Math.pow(((gam + 1) * Mn * Mn) / ((gam - 1) * Mn * Mn + 2), gam / (gam - 1)) *
        Math.pow((gam + 1) / (2 * gam * Mn * Mn - (gam - 1)), 1 / (gam - 1)),
    }
  }
  const pw = ok ? props(bw) : null
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 56, y: 24, w: W - 76, h: H - 70 },
      [
        { x: th, y: betas, color: C.blue, label: 'θ–β–M curve (upper = strong, lower = weak)' },
        {
          x: [0, tmax],
          y: [(mu * 180) / Math.PI, (mu * 180) / Math.PI],
          color: C.grid,
          dash: [4, 4],
          label: 'Mach angle μ',
        },
        ...(ok
          ? [
              { x: [d, d], y: [bw, bs], color: C.orange, label: 'deflection θ' },
              { x: [d], y: [bw], color: C.green, label: 'weak' },
              { x: [d], y: [bs], color: C.red, label: 'strong' },
            ]
          : []),
      ],
      { xlabel: 'flow deflection θ [deg]', ylabel: 'shock angle β [deg]' },
    )
    if (!ok) text(g, 'θ exceeds θ_max: detached (bow) shock', 80, H - 12, C.red, 13)
  }
  return (
    <Lab2D
      title="Oblique shock: the θ–β–M relation"
      sub="tanθ = 2cotβ (M²sin²β − 1) / [M²(γ + cos2β) + 2]"
      draw={draw}
      readout={
        ok && pw
          ? `\\theta_{max}=${fmt(tmax, 1)}^\\circ\\quad \\beta_{weak}=${fmt(bw, 1)}^\\circ\\ (\\beta_{strong}=${fmt(bs, 1)}^\\circ)\\quad M_2=${fmt(pw.M2, 2)}\\quad \\frac{p_2}{p_1}=${fmt(pw.p, 2)}\\quad \\frac{T_2}{T_1}=${fmt(pw.T, 2)}\\quad \\frac{p_{02}}{p_{01}}=${fmt(pw.pt, 3)}`
          : `\\theta_{max}=${fmt(tmax, 1)}^\\circ<\\theta\\ \\text{(detached shock)}`
      }
      controls={
        <>
          <Slider
            label="M_1"
            name="upstream Mach number"
            def="Mach number of the supersonic flow approaching the wedge."
            value={v.M}
            min={1.2}
            max={6}
            step={0.1}
            unit=""
            onChange={(x) => set('M', x)}
          />
          <Slider
            label="\theta"
            name="wedge deflection"
            def="Angle through which the wall turns the flow."
            value={v.d}
            min={1}
            max={45}
            step={0.5}
            unit="°"
            onChange={(x) => set('d', x)}
          />
          <Note>
            For a given M₁ and deflection there are two attached solutions: the weak shock (usual, M₂ still
            supersonic) and the strong shock (subsonic behind). Above θ_max no attached solution exists and a
            curved detached shock stands ahead of the body. Total pressure always falls across a shock.
          </Note>
        </>
      }
    />
  )
}
