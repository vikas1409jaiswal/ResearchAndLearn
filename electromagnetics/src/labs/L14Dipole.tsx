import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L14Dipole() {
  const [v, set] = useVals({ L: 0.5, Pt: 10, R: 1000, Gr: 2.15, f: 900 })
  const kh = Math.PI * v.L,
    F = (t: number) => {
      const s = Math.sin(t)
      return Math.abs(s) < 1e-6 ? 0 : (Math.cos(kh * Math.cos(t)) - Math.cos(kh)) / s
    }
  const n = 720,
    th = lin(0, Math.PI, n)
  let Fm = 0,
    I = 0
  th.forEach((t) => {
    const q = F(t)
    Fm = Math.max(Fm, Math.abs(q))
    I += q * q * Math.sin(t) * (Math.PI / n)
  })
  const Dr = (2 * Fm * Fm) / I,
    Dd = 10 * Math.log10(Dr)
  const lamb = 3e8 / (v.f * 1e6),
    Prx = v.Pt * Dr * Math.pow(10, v.Gr / 10) * (lamb / (4 * Math.PI * v.R)) ** 2,
    dBm = 10 * Math.log10(Prx * 1000)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = W / 2,
      cy = H / 2,
      rr = Math.min(W, H) * 0.4
    g.strokeStyle = C.axis
    g.lineWidth = 1
    for (const k of [0.25, 0.5, 0.75, 1]) {
      g.beginPath()
      g.arc(cx, cy, rr * k, 0, 7)
      g.stroke()
    }
    g.beginPath()
    g.moveTo(cx - rr - 10, cy)
    g.lineTo(cx + rr + 10, cy)
    g.moveTo(cx, cy - rr - 10)
    g.lineTo(cx, cy + rr + 10)
    g.stroke()
    g.strokeStyle = C.orange
    g.lineWidth = 2.5
    g.beginPath()
    th.forEach((t, i) => {
      const q = Math.abs(F(t)) / Fm,
        px = cx + rr * q * Math.sin(t),
        py = cy - rr * q * Math.cos(t)
      i ? g.lineTo(px, py) : g.moveTo(px, py)
    })
    for (let i = th.length - 1; i >= 0; i--) {
      const t = th[i],
        q = Math.abs(F(t)) / Fm
      g.lineTo(cx - rr * q * Math.sin(t), cy - rr * q * Math.cos(t))
    }
    g.closePath()
    g.stroke()
    g.strokeStyle = C.blue
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(cx, cy - 14 * Math.min(2, v.L * 10))
    g.lineTo(cx, cy + 14 * Math.min(2, v.L * 10))
    g.stroke()
    text(g, 'dipole along the vertical axis; normalised |E| pattern (θ from the axis)', 16, 24, C.text, 12)
  }
  return (
    <Lab2D
      title="Dipole antenna pattern, directivity and a radio link"
      sub="far-field pattern of a centre-fed linear antenna; Friis transmission equation"
      draw={draw}
      readout={`F(\\theta)=\\dfrac{\\cos(\\tfrac{\\pi L}\\lambda\\cos\\theta)-\\cos\\tfrac{\\pi L}\\lambda}{\\sin\\theta}\\quad D=${fmt(Dr, 2)}\\ (${fmt(Dd, 2)}\\ \\text{dBi})\\quad P_r=P_tG_tG_r\\Big(\\dfrac\\lambda{4\\pi R}\\Big)^2=${fmt(Prx * 1e6, 3)}\\ \\mu\\text{W}\\ (${fmt(dBm, 1)}\\ \\text{dBm})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="L"
            label={'L/\\lambda'}
            name="dipole length in wavelengths"
            def="Total length of the antenna divided by the wavelength. A half-wave dipole is 0.5; beyond about 1.25 the pattern splits into several lobes."
            min={0.1}
            max={2}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="Pt"
            label={'P_t'}
            name="transmitted power"
            def="Power fed to the transmitting antenna, which is taken as lossless."
            min={0.1}
            max={100}
            step={0.1}
            unit=" W"
          />
          <Sl
            v={v}
            set={set}
            k="R"
            label={'R'}
            name="distance"
            def="Distance between the transmitting and receiving antennas. Received power falls with its square."
            min={10}
            max={10000}
            step={10}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="Gr"
            label={'G_r'}
            name="receive-antenna gain"
            def="Gain of the receiving antenna compared with an isotropic one. A half-wave dipole has 2.15 dBi."
            min={0}
            max={30}
            step={1}
            unit=" dBi"
          />
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="frequency"
            def="Frequency of the radio link. For fixed antenna gains, the received power falls as frequency rises."
            min={100}
            max={3000}
            step={50}
            unit=" MHz"
          />
          <Note>
            {
              'A thin centre-fed dipole of length L has the far-field pattern F(θ) shown. The short dipole (L much less than λ) has a sin θ pattern and a directivity of 1.5 (1.76 dBi); the half-wave dipole, 1.64 (2.15 dBi); a full-wave dipole is more directive but its feed impedance is very high; beyond 1.25 λ the pattern splits into side lobes. Directivity D = 4π/∫(F²/Fm²) dΩ is found numerically. The Friis equation Pr = Pt Gt Gr (λ/4πR)² gives the received power in free space: it falls with the square of distance and, for fixed antenna gains, with the square of frequency. Lossless antennas, matched polarisation.'
            }
          </Note>
        </>
      }
    />
  )
}
