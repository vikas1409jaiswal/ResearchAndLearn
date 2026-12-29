import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

/** Solid circular shaft under axial load, bending and torque; critical point on the outer surface. */
export default function L11Combined() {
  const [v, set] = useVals({ P: 50, M: 1.2, T: 1.5, D: 50, sy: 300 })
  const D = v.D,
    A = (Math.PI * D * D) / 4,
    I = (Math.PI * D ** 4) / 64,
    J = 2 * I
  const sx = (v.P * 1e3) / A + (v.M * 1e6 * (D / 2)) / I,
    txy = (v.T * 1e6 * (D / 2)) / J
  const c = sx / 2,
    R = Math.sqrt((sx / 2) ** 2 + txy ** 2),
    s1 = c + R,
    s2 = c - R
  const tresca = Math.max(Math.abs(s1 - s2), Math.abs(s1), Math.abs(s2)),
    vm = Math.sqrt(s1 * s1 - s1 * s2 + s2 * s2)
  const fsT = v.sy / tresca,
    fsV = v.sy / vm
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = W * 0.4,
      cy = H / 2,
      sc = Math.min(W * 0.34, H * 0.4) / Math.max(R + Math.abs(c), 1)
    const x0 = cx - c * sc,
      px = (sg: number) => x0 + sg * sc,
      py = (t: number) => cy - t * sc
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(20, cy)
    g.lineTo(W * 0.78, cy)
    g.moveTo(x0, 20)
    g.lineTo(x0, H - 40)
    g.stroke()
    text(g, 'σ', W * 0.78 - 14, cy - 6, C.axis, 12)
    text(g, 'τ', x0 + 6, 30, C.axis, 12)
    g.strokeStyle = C.blue
    g.lineWidth = 2.5
    g.beginPath()
    g.arc(cx, cy, R * sc, 0, 7)
    g.stroke()
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(px(sx), py(txy), 5, 0, 7)
    g.fill()
    g.beginPath()
    g.arc(px(0), py(-txy), 5, 0, 7)
    g.fill()
    g.strokeStyle = C.orange
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(px(sx), py(txy))
    g.lineTo(px(0), py(-txy))
    g.stroke()
    g.fillStyle = C.green
    g.beginPath()
    g.arc(px(s1), cy, 5, 0, 7)
    g.arc(px(s2), cy, 5, 0, 7)
    g.fill()
    text(g, 'σ₁', px(s1) + 6, cy - 8, C.green, 12)
    text(g, 'σ₂', px(s2) - 22, cy - 8, C.green, 12)
    text(g, 'x (σx, τxy)', px(sx) + 8, py(txy) - 6, C.orange, 12)
    const bx = W * 0.8,
      bh = H - 120,
      mk = (i: number, f: number, lab: string, col: string) => {
        const h = (Math.min(f, 4) / 4) * bh
        g.fillStyle = col
        g.fillRect(bx + i * 60, 60 + bh - h, 40, h)
        text(g, f.toFixed(2), bx + i * 60, 52 + bh - h, C.text, 12)
        text(g, lab, bx + i * 60, 60 + bh + 16, C.text, 11)
      }
    text(g, 'safety factor', bx, 40, C.text, 12)
    mk(0, fsT, 'Tresca', C.purple)
    mk(1, fsV, 'von Mises', C.cyan)
    g.strokeStyle = C.red
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(bx - 4, 60 + bh - bh / 4)
    g.lineTo(bx + 116, 60 + bh - bh / 4)
    g.stroke()
    g.setLineDash([])
    text(g, 'n = 1', bx + 80, 60 + bh - bh / 4 - 4, C.red, 11)
  }
  return (
    <Lab2D
      title="Combined loading and failure theories"
      sub="axial + bending + torsion → principal stresses → Tresca and von Mises"
      draw={draw}
      readout={`\\sigma_x=${fmt(sx, 0)},\\ \\tau_{xy}=${fmt(txy, 0)}\\ \\text{MPa}\\quad \\sigma_{1,2}=${fmt(s1, 0)},\\ ${fmt(s2, 0)}\\quad \\tau_{max}=${fmt(R, 0)}\\quad \\sigma_{vM}=${fmt(vm, 0)}\\quad n_{Tresca}=${fmt(fsT, 2)},\\ n_{vM}=${fmt(fsV, 2)}`}
      controls={
        <>
          <Slider
            label="P"
            name="axial load"
            def="Axial tension on the shaft."
            value={v.P}
            min={-100}
            max={200}
            step={5}
            unit=" kN"
            onChange={(x) => set('P', x)}
          />
          <Slider
            label="M"
            name="bending moment"
            def="Bending moment at the section."
            value={v.M}
            min={0}
            max={4}
            step={0.1}
            unit=" kN·m"
            onChange={(x) => set('M', x)}
          />
          <Slider
            label="T"
            name="torque"
            def="Twisting moment at the section."
            value={v.T}
            min={0}
            max={4}
            step={0.1}
            unit=" kN·m"
            onChange={(x) => set('T', x)}
          />
          <Slider
            label="D"
            name="shaft diameter"
            def="Solid circular shaft."
            value={v.D}
            min={25}
            max={100}
            step={1}
            unit=" mm"
            onChange={(x) => set('D', x)}
          />
          <Slider
            label="\sigma_y"
            name="yield strength"
            def="Yield strength of the ductile material."
            value={v.sy}
            min={150}
            max={600}
            step={10}
            unit=" MPa"
            onChange={(x) => set('sy', x)}
          />
          <Note>
            Superposition: axial and bending stresses add into σ_x on the extreme fibre while torsion gives
            τ_xy; Mohr’s circle through (σ_x, τ_xy) and (0, −τ_xy) yields the principal stresses. Ductile
            materials fail by shear: Tresca says max |σ₁−σ₂| (or |σ|) = σ_y, von Mises says √(σ₁² − σ₁σ₂ +
            σ₂²) = σ_y. von Mises is less conservative and fits tests better. A safety factor under 1 means
            yielding.
          </Note>
        </>
      }
    />
  )
}
