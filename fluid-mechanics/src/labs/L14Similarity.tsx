import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { modelSpeeds } from '../lib/motion.ts'
import { fmt, useVals } from '@shared/vals'

export default function L14Similarity() {
  const [v, set] = useVals({ Lp: 100, Vp: 10, lam: 0.04, nu: 1 })
  const lam = v.lam,
    nuR = v.nu // ν_m / ν_p
  const { froude: Vfr, reynolds: Vre } = modelSpeeds(v.Vp, lam, nuR)
  const Rep = (v.Vp * v.Lp) / 1.0e-6,
    Rem = (Vfr * lam * v.Lp) / (1.0e-6 * nuR)
  const lams: number[] = [],
    vf: number[] = [],
    vr: number[] = []
  for (let i = 0; i <= 60; i++) {
    const l = Math.pow(10, -2 + (i / 60) * 1.7)
    lams.push(l)
    vf.push(v.Vp * Math.sqrt(l))
    vr.push((v.Vp * nuR) / l)
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    plotBox(
      g,
      { x: 62, y: 24, w: w - 80, h: h - 70 },
      [
        { x: lams, y: vf, color: C.blue, label: 'V_m for Froude match (free-surface waves)' },
        { x: lams, y: vr, color: C.orange, label: 'V_m for Reynolds match (viscous drag)' },
        { x: [lam], y: [Vfr], color: C.green, label: 'your model' },
      ],
      { xlabel: 'length scale λ = L_m/L_p', ylabel: 'model speed V_m [m/s]', logx: true, logy: true },
    )
  }
  return (
    <Lab2D
      title="Model testing: Froude vs Reynolds similarity"
      sub="Π groups: Re = VL/ν, Fr = V/√(gL)"
      draw={draw}
      readout={`V_m^{(Fr)}=V_p\\sqrt{\\lambda}=${fmt(Vfr)}\\ \\text{m/s}\\quad V_m^{(Re)}=V_p\\nu_r/\\lambda=${fmt(Vre, 0)}\\ \\text{m/s}\\quad \\frac{Re_m}{Re_p}\\Big|_{Fr}=\\lambda^{3/2}/\\nu_r=${fmt(Rem / Rep, 4)}\\quad F_m/F_p=\\lambda^3=${fmt(lam ** 3, 6)}`}
      controls={
        <>
          <Slider
            label="L_p"
            name="prototype length"
            def="Length of the full-size ship or structure."
            value={v.Lp}
            min={10}
            max={300}
            unit=" m"
            onChange={(x) => set('Lp', x)}
          />
          <Slider
            label="V_p"
            name="prototype speed"
            def="Speed of the full-size body."
            value={v.Vp}
            min={1}
            max={30}
            step={0.5}
            unit=" m/s"
            onChange={(x) => set('Vp', x)}
          />
          <Slider
            label="\lambda"
            name="length scale"
            def="Model length divided by prototype length. 0.04 means a 1:25 model."
            value={v.lam}
            min={0.01}
            max={0.5}
            step={0.005}
            unit=""
            onChange={(x) => set('lam', x)}
          />
          <Slider
            label="\nu_m/\nu_p"
            name="viscosity ratio"
            def="Kinematic viscosity of the model fluid relative to the prototype fluid (water). A very low value would need an exotic fluid."
            value={v.nu}
            min={0.05}
            max={2}
            step={0.05}
            unit=""
            onChange={(x) => set('nu', x)}
          />
          <Note>
            You cannot match both Re and Fr with the same fluid: Fr matching needs V_m = V_p√λ, Re matching
            needs V_m = V_p/λ. Ship models are run at Froude similarity and the Reynolds mismatch is corrected
            for skin friction separately.
          </Note>
        </>
      }
    />
  )
}
