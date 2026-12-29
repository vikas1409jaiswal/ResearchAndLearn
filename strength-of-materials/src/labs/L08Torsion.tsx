import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Torsion() {
  const [v, set] = useVals({ T: 2, D: 60, k: 0, L: 1.5, rpm: 1500 })
  const D = v.D,
    d = v.k * D,
    J = (Math.PI * (D ** 4 - d ** 4)) / 32 // mm^4
  const G = 80e3 // MPa
  const T = v.T * 1e6 // N·mm
  const tmax = (T * (D / 2)) / J,
    phi = (T * v.L * 1000) / (G * J)
  const kW = (v.T * 1000 * ((2 * Math.PI * v.rpm) / 60)) / 1000
  const area = (Math.PI * (D * D - d * d)) / 4,
    tmaxSolid = (16 * T) / (Math.PI * D ** 3)
  const rs = lin(d / 2, D / 2, 40)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = 130,
      cy = H / 2 - 10,
      R = 90
    g.fillStyle = '#2b3a5c'
    g.beginPath()
    g.arc(cx, cy, R, 0, 7)
    g.fill()
    g.fillStyle = C.bg
    g.beginPath()
    g.arc(cx, cy, R * v.k, 0, 7)
    g.fill()
    g.strokeStyle = C.orange
    g.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r0 = R * v.k + 8,
        r1 = R - 6
      g.beginPath()
      g.moveTo(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a))
      g.lineTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a))
      g.stroke()
    }
    text(g, 'τ ∝ r (linear)', cx - 40, cy + R + 28, C.text, 12)
    plotBox(
      g,
      { x: 290, y: 24, w: W - 330, h: H - 100 },
      [{ x: rs, y: rs.map((r) => (T * r) / J), color: C.orange, label: 'τ(r) = T r / J' }],
      {
        xlabel: 'radius r [mm]',
        ylabel: 'shear stress [MPa]',
        xr: [0, D / 2],
        yr: [0, Math.max(tmax * 1.2, 20)],
      },
    )
  }
  return (
    <Lab2D
      title="Torsion of circular shafts"
      sub="shear stress, angle of twist and power transmission"
      draw={draw}
      readout={`\\tau_{max}=\\dfrac{Tc}{J}=${fmt(tmax, 1)}\\ \\text{MPa}\\quad J=${fmt(J / 1e6, 3)}\\times10^{6}\\ \\text{mm}^4\\quad \\varphi=\\dfrac{TL}{GJ}=${fmt((phi * 180) / Math.PI, 2)}^\\circ\\quad P=T\\omega=${fmt(kW, 0)}\\ \\text{kW}\\quad \\text{hollow vs solid: }\\tau\\times${fmt(tmax / tmaxSolid, 2)}\\ \\text{for }${fmt((area / ((Math.PI * D * D) / 4)) * 100, 0)}\\%\\ \\text{of the material}`}
      controls={
        <>
          <Slider
            label="T"
            name="torque"
            def="Twisting moment transmitted by the shaft."
            value={v.T}
            min={0.2}
            max={6}
            step={0.1}
            unit=" kN·m"
            onChange={(x) => set('T', x)}
          />
          <Slider
            label="D"
            name="outer diameter"
            def="Outside diameter of the shaft."
            value={v.D}
            min={30}
            max={120}
            step={1}
            unit=" mm"
            onChange={(x) => set('D', x)}
          />
          <Slider
            label="d/D"
            name="hollowness ratio"
            def="Inner over outer diameter; 0 = solid shaft."
            value={v.k}
            min={0}
            max={0.9}
            step={0.05}
            unit=""
            onChange={(x) => set('k', x)}
          />
          <Slider
            label="L"
            name="shaft length"
            def="Length over which the twist accumulates."
            value={v.L}
            min={0.3}
            max={3}
            step={0.1}
            unit=" m"
            onChange={(x) => set('L', x)}
          />
          <Slider
            label="n"
            name="speed"
            def="Rotational speed used to compute transmitted power P = Tω."
            value={v.rpm}
            min={100}
            max={5000}
            step={100}
            unit=" rpm"
            onChange={(x) => set('rpm', x)}
          />
          <Note>
            Plane sections stay plane and radii stay straight, so shear strain grows linearly with r: γ =
            rφ/L, τ = Gγ. The material near the axis hardly works, which is why hollow shafts transmit the
            same torque for much less weight. Steel (G = 80 GPa) assumed. Design: choose D from τ_allow =
            16T/(πD³) for a solid shaft, then check the twist.
          </Note>
        </>
      }
    />
  )
}
