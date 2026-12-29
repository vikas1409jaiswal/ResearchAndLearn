import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Idealised ductile-steel curve: elastic → yield plateau → strain hardening → necking drop. */
const curve = (e: number, E: number, sy: number, su: number) => {
  const ey = sy / E,
    ep = ey + 0.015,
    eu = 0.16,
    ef = 0.24
  if (e <= ey) return E * e
  if (e <= ep) return sy
  if (e <= eu) {
    const t = (e - ep) / (eu - ep)
    return sy + (su - sy) * (1 - (1 - t) * (1 - t))
  }
  return su - (su - 0.75 * su) * ((e - eu) / (ef - eu)) ** 2
}
export default function L06Tensile() {
  const [v, set] = useVals({ E: 200, sy: 250, su: 400, pos: 0.08 })
  const es = lin(0, 0.24, 240),
    ss = es.map((e) => curve(e, v.E * 1000, v.sy, v.su))
  const ey = v.sy / (v.E * 1000),
    e = v.pos,
    s = curve(e, v.E * 1000, v.sy, v.su)
  const plastic = e > ey,
    eperm = plastic ? e - s / (v.E * 1000) : 0
  const U = ss.reduce((a, q) => a + q * 0.001, 0)
  const nu = 0.3,
    elat = -nu * (s / (v.E * 1000)) - 0.5 * Math.max(0, e - ey)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 100, h: H - 80 },
      [{ x: es, y: ss, color: C.blue, label: 'engineering stress–strain' }],
      { xlabel: 'strain ε', ylabel: 'stress σ [MPa]', xr: [0, 0.24], yr: [0, v.su * 1.15] },
    )
    if (plastic) {
      g.strokeStyle = C.green
      g.setLineDash([5, 4])
      g.beginPath()
      g.moveTo(X(e), Y(s))
      g.lineTo(X(eperm), Y(0))
      g.stroke()
      g.setLineDash([])
      text(g, `permanent set ${(eperm * 100).toFixed(2)} %`, X(eperm) + 6, Y(0) - 8, C.green, 12)
    }
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(e), Y(s), 6, 0, 7)
    g.fill()
    g.strokeStyle = C.axis
    g.setLineDash([3, 4])
    g.beginPath()
    g.moveTo(X(0), Y(v.sy))
    g.lineTo(X(0.25), Y(v.sy))
    g.stroke()
    g.setLineDash([])
    text(g, `σ_y = ${v.sy}`, X(0.17), Y(v.sy) + 16, C.axis, 12)
    text(g, `σ_u = ${v.su}`, X(0.12), Y(v.su) - 8, C.axis, 12)
  }
  return (
    <Lab2D
      title="Tensile test and the stress–strain curve"
      sub="elastic, yield, hardening, necking; unloading is parallel to the elastic line"
      draw={draw}
      readout={`\\sigma=${fmt(s, 0)}\\ \\text{MPa}\\quad \\varepsilon=${fmt(e * 100, 2)}\\%\\quad \\text{${plastic ? 'plastic: permanent set ' + fmt(eperm * 100, 2) + '\\%' : 'elastic'}}\\quad \\varepsilon_{lat}\\approx${fmt(elat * 100, 2)}\\%\\quad u_T\\approx${fmt(U, 0)}\\ \\text{MJ/m}^3`}
      controls={
        <>
          <Slider
            label="E"
            name="Young’s modulus"
            def="Slope of the elastic line."
            value={v.E}
            min={50}
            max={210}
            step={5}
            unit=" GPa"
            onChange={(x) => set('E', x)}
          />
          <Slider
            label="\sigma_y"
            name="yield strength"
            def="Stress where permanent deformation starts."
            value={v.sy}
            min={100}
            max={500}
            step={10}
            unit=" MPa"
            onChange={(x) => set('sy', Math.min(x, v.su - 20))}
          />
          <Slider
            label="\sigma_u"
            name="ultimate strength"
            def="Maximum engineering stress, reached at the start of necking."
            value={v.su}
            min={200}
            max={700}
            step={10}
            unit=" MPa"
            onChange={(x) => set('su', Math.max(x, v.sy + 20))}
          />
          <Slider
            label="\varepsilon"
            name="strain (test position)"
            def="Current strain of the specimen."
            value={v.pos}
            min={0}
            max={0.24}
            step={0.001}
            unit=""
            onChange={(x) => set('pos', x)}
          />
          <Note>
            Below σ_y the bar springs back (Hooke: σ = Eε). Beyond it, unloading follows a line parallel to
            the elastic one, leaving a permanent set. The area under the curve is the modulus of toughness —
            the energy per unit volume to fracture. Engineering stress uses the original area, so it drops
            after necking even though true stress keeps rising. Poisson’s ratio (≈ 0.3) gives the lateral
            contraction.
          </Note>
        </>
      }
    />
  )
}
