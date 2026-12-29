import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { cabs, carg, cdiv, cmul, type Cx } from '@shared/numeric'
import { C, plotBox } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L15Coupled() {
  const [v, set] = useVals({ L1: 500, L2: 2000, k: 0.995, R: 1, RL: 50 }) // mH, mH, Ω, Ω
  const L1 = v.L1 * 1e-3,
    L2 = v.L2 * 1e-3,
    M = v.k * Math.sqrt(L1 * L2),
    n = Math.sqrt(L2 / L1)
  const gain = (f: number): { m: number; ph: number; zin: Cx } => {
    const w = 2 * Math.PI * f
    const Z11: Cx = [v.R, w * L1],
      Z22: Cx = [v.R + v.RL, w * L2]
    const refl = cdiv([w * w * M * M, 0], Z22),
      Zin: Cx = [Z11[0] + refl[0], Z11[1] + refl[1]]
    const I1 = cdiv([1, 0], Zin),
      I2 = cdiv(cmul([0, -w * M], I1), Z22) // sign: I2 = −jωM I1 / Z22
    const V2 = cmul(I2, [-v.RL, 0]) // output across RL with polarity so ideal gain is positive
    return { m: cabs(V2), ph: (carg(V2) * 180) / Math.PI, zin: Zin }
  }
  const fs = Array.from({ length: 120 }, (_, i) => 1 * Math.pow(10, (i / 119) * 5)),
    gs = fs.map((f) => 20 * Math.log10(Math.max(gain(f).m, 1e-6)))
  const g1k = gain(100),
    fLo = v.RL / n ** 2 / (2 * Math.PI * L1),
    fHi = fLo / (1 - v.k * v.k)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    plotBox(
      g,
      { x: 62, y: 24, w: W - 80, h: H - 74 },
      [
        { x: fs, y: gs, color: C.blue, label: '|V₂/V₁| [dB]' },
        {
          x: [1, 1e5],
          y: [20 * Math.log10(n), 20 * Math.log10(n)],
          color: C.green,
          dash: [5, 4],
          label: 'ideal transformer 20log(√(L₂/L₁))',
        },
      ],
      { xlabel: 'f [Hz]', ylabel: 'gain [dB]', logx: true },
    )
  }
  return (
    <Lab2D
      title="Magnetically coupled coils and the transformer"
      sub="M = k√(L₁L₂) ; Z_in = R₁ + jωL₁ + ω²M²/Z₂₂"
      draw={draw}
      readout={`M=${fmt(M * 1000, 1)}\\ \\text{mH}\\quad n=\\sqrt{L_2/L_1}=${fmt(n, 2)}\\quad |V_2/V_1|_{100\\,\\text{Hz}}=${fmt(g1k.m, 3)}\\ (${fmt(g1k.ph, 0)}^\\circ)\\quad |Z_{in}|=${fmt(cabs(g1k.zin), 1)}\\ \\Omega`}
      controls={
        <>
          <Slider
            label="L_1"
            name="primary inductance"
            def="Self-inductance of the primary coil."
            value={v.L1}
            min={10}
            max={500}
            step={10}
            unit=" mH"
            onChange={(x) => set('L1', x)}
          />
          <Slider
            label="L_2"
            name="secondary inductance"
            def="Self-inductance of the secondary coil; the turns ratio is √(L₂/L₁)."
            value={v.L2}
            min={10}
            max={2000}
            step={10}
            unit=" mH"
            onChange={(x) => set('L2', x)}
          />
          <Slider
            label="k"
            name="coupling coefficient"
            def="Fraction of flux linking both coils (0 = none, 1 = perfect)."
            value={v.k}
            min={0.1}
            max={0.999}
            step={0.01}
            unit=""
            onChange={(x) => set('k', x)}
          />
          <Slider
            label="R"
            name="winding resistance"
            def="Resistance of each winding."
            value={v.R}
            min={0.1}
            max={20}
            step={0.1}
            unit=" Ω"
            onChange={(x) => set('R', x)}
          />
          <Slider
            label="R_L"
            name="load"
            def="Load resistor on the secondary."
            value={v.RL}
            min={1}
            max={500}
            step={1}
            unit=" Ω"
            onChange={(x) => set('RL', x)}
          />
          <Note>
            Below f_low ≈ {fLo.toFixed(1)} Hz the magnetising reactance is too small and the gain collapses;
            between f_low and f_high ≈ {fHi.toFixed(0)} Hz the loaded transformer behaves as the ideal turns
            ratio √(L₂/L₁); above f_high the leakage inductance (1 − k²)L₁ blocks the current and the gain
            falls. Perfect coupling (k → 1) widens the band.
          </Note>
        </>
      }
    />
  )
}
