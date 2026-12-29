import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Cantilever of length L: strain energy, Castigliano deflection and impact of a falling weight. */
export default function L12Energy() {
  const [v, set] = useVals({ P: 2, L: 2, EI: 2000, h: 0.05 })
  const dst = (v.P * 1000 * (v.L * 1000) ** 3) / (3 * v.EI * 1e9) // mm : EI in kN·m² -> N·mm²: ×1e9
  const U = (0.5 * v.P * 1000 * dst) / 1000 // J (N·mm → ×1e-3)
  const ratio = (v.h * 1000) / dst,
    nImp = 1 + Math.sqrt(1 + 2 * ratio)
  const rs = lin(0, 40, 160),
    imp = rs.map((r) => 1 + Math.sqrt(1 + 2 * r))
  const xs = lin(0, v.L, 80),
    Mx = xs.map((x) => v.P * (v.L - x)),
    defl = xs.map((x) => (v.P * 1000 * (x * 1000) ** 2 * (3 * v.L * 1000 - x * 1000)) / (6 * v.EI * 1e9))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const hh = (H - 110) / 2
    plotBox(
      g,
      { x: 70, y: 22, w: W * 0.45, h: hh },
      [{ x: xs, y: Mx.map((m) => m ** 2 / (2 * v.EI)), color: C.green, label: 'energy density M²/2EI' }],
      { xlabel: 'x from the wall [m]', xr: [0, v.L] },
    )
    plotBox(
      g,
      { x: 70, y: 22 + hh + 50, w: W * 0.45, h: hh },
      [{ x: xs, y: defl, color: C.blue, label: 'deflection [mm]' }],
      { xlabel: 'x [m]', xr: [0, v.L] },
    )
    const { X, Y } = plotBox(
      g,
      { x: 70 + W * 0.45 + 70, y: 22, w: W - W * 0.45 - 170, h: H - 80 },
      [{ x: rs, y: imp, color: C.orange, label: 'impact factor' }],
      { xlabel: 'drop height / static deflection', xr: [0, 40], yr: [0, 14] },
    )
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(Math.min(ratio, 40)), Y(Math.min(nImp, 14)), 6, 0, 7)
    g.fill()
    text(g, `n = ${nImp.toFixed(1)}`, X(Math.min(ratio, 40)) - 30, Y(Math.min(nImp, 14)) - 10, C.red, 12)
  }
  return (
    <Lab2D
      title="Strain energy, Castigliano and impact loading"
      sub="a cantilever with an end load, or a falling weight"
      draw={draw}
      readout={`U=\\int\\dfrac{M^2}{2EI}dx=\\dfrac{P^2L^3}{6EI}=${fmt(U, 2)}\\ \\text{J}\\quad \\delta_{st}=\\dfrac{\\partial U}{\\partial P}=\\dfrac{PL^3}{3EI}=${fmt(dst, 2)}\\ \\text{mm}\\quad \\delta_{max}=\\delta_{st}\\Big(1+\\sqrt{1+\\dfrac{2h}{\\delta_{st}}}\\Big)=${fmt(nImp * dst, 1)}\\ \\text{mm}\\ (\\times${fmt(nImp, 1)})`}
      controls={
        <>
          <Slider
            label="P"
            name="weight / end load"
            def="Static end load (the weight that is dropped)."
            value={v.P}
            min={0.2}
            max={10}
            step={0.1}
            unit=" kN"
            onChange={(x) => set('P', x)}
          />
          <Slider
            label="L"
            name="beam length"
            def="Length of the cantilever."
            value={v.L}
            min={0.5}
            max={4}
            step={0.1}
            unit=" m"
            onChange={(x) => set('L', x)}
          />
          <Slider
            label="EI"
            name="flexural rigidity"
            def="Young’s modulus times second moment of area."
            value={v.EI}
            min={500}
            max={8000}
            step={100}
            unit=" kN·m²"
            onChange={(x) => set('EI', x)}
          />
          <Slider
            label="h"
            name="drop height"
            def="Height from which the weight falls onto the free end."
            value={v.h}
            min={0}
            max={0.5}
            step={0.01}
            unit=" m"
            onChange={(x) => set('h', x)}
          />
          <Note>
            Work done by a slowly applied load is stored as strain energy: U = ∫M²/2EI dx for bending.
            Castigliano’s theorem gives the deflection under a load as δ = ∂U/∂P, so no integration of the
            elastic curve is needed. For a falling weight, equate its energy P(h+δ) to ½Kδ² with K = P/δ_st:
            even h = 0 (suddenly applied load) doubles the static deflection and stress; larger drops multiply
            them far more.
          </Note>
        </>
      }
    />
  )
}
