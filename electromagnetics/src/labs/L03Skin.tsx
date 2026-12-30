import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const MAT = {
  cu: ['Copper', 5.8e7, 1],
  al: ['Aluminium', 3.5e7, 1],
  fe: ['Iron (μr=200)', 1e7, 200],
  sea: ['Seawater', 4, 1],
} as const
type M = keyof typeof MAT
export default function L03Skin() {
  const [mat, setMat] = useState<M>('cu'),
    [lf, setLf] = useState(4) // log10 f
  const f = 10 ** lf,
    [, sig, mur] = MAT[mat]
  const mu = 4 * Math.PI * 1e-7 * mur,
    delta = 1 / Math.sqrt(Math.PI * f * mu * sig)
  const fmt = (m: number) =>
    m >= 1 ? `${m.toFixed(2)} m` : m >= 1e-3 ? `${(m * 1e3).toFixed(2)} mm` : `${(m * 1e6).toFixed(1)} µm`
  const zmax = 4 * delta
  const zs: number[] = [],
    env: number[] = [],
    wave: number[] = []
  for (let i = 0; i <= 200; i++) {
    const z = (zmax * i) / 200
    zs.push(z / delta)
    env.push(Math.exp(-z / delta))
    wave.push(Math.exp(-z / delta) * Math.cos(z / delta))
  }
  const Rratio = 1 / (sig * delta) // surface resistance Ω/□ (per square)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const { X, Y } = plotBox(
      g,
      { x: 70, y: 40, w: w - 110, h: h - 120 },
      [
        { x: zs, y: env, color: C.orange, label: 'envelope e^(−z/δ)' },
        { x: zs, y: wave, color: C.cyan, label: 'field at t = 0' },
        { x: zs, y: env.map((v) => -v), color: C.orange },
      ],
      { xr: [0, 4], yr: [-1.1, 1.1], xlabel: 'depth into the conductor z/δ', ylabel: 'E / E₀' },
    )
    g.strokeStyle = C.red
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(1), Y(-1.1))
    g.lineTo(X(1), Y(1.1))
    g.stroke()
    g.setLineDash([])
    text(g, 'z = δ  (37 %)', X(1) + 6, Y(0.85), C.red, 12)
    text(
      g,
      `δ = ${fmt(delta)}   (current density is below 2 % at 4δ = ${fmt(4 * delta)})`,
      76,
      24,
      C.text,
      13,
    )
    void Rratio
  }
  return (
    <Lab2D
      title="Skin effect — plane wave in a conductor"
      sub="fields (and current) decay exponentially from the surface; δ shrinks with frequency, conductivity and permeability"
      draw={draw}
      readout={`\\delta=\\frac{1}{\\sqrt{\\pi f\\mu\\sigma}}=${fmt(delta)}\\quad f=${f >= 1e6 ? (f / 1e6).toFixed(1) + '\\text{ MHz}' : f >= 1e3 ? (f / 1e3).toFixed(1) + '\\text{ kHz}' : f.toFixed(0) + '\\text{ Hz}'}\\quad R_s=\\frac{1}{\\sigma\\delta}=${(Rratio * 1000).toFixed(2)}\\ \\text{m}\\Omega/\\square`}
      controls={
        <>
          <Choice
            label="Conductor material"
            value={mat}
            options={(Object.keys(MAT) as M[]).map((x) => [x, MAT[x][0]] as [M, string])}
            onChange={setMat}
          />
          <Slider
            label="log f"
            value={lf}
            min={1}
            max={10}
            step={0.1}
            unit=""
            name="log10 of frequency in Hz"
            def="4 = 10 kHz, 6 = 1 MHz, 9 = 1 GHz."
            onChange={setLf}
          />
          <Note>
            At 50 Hz the skin depth of copper is about 9 mm — thin enough to matter only for very thick
            busbars. At 1 GHz it is ~2 µm, so RF current flows in a thin surface layer and a silver plating is
            enough. Seawater has a skin depth of metres at low frequency — why submarines use VLF.
          </Note>
        </>
      }
    />
  )
}
