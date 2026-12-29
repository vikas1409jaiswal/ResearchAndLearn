import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L11Wave() {
  const [v, set] = useVals({ f: 100, er: 4, mr: 1, sg: 0.01 })
  const mu0 = 4e-7 * Math.PI,
    e0 = 8.854e-12,
    w = 2 * Math.PI * v.f * 1e6,
    eps = v.er * e0,
    mu = v.mr * mu0,
    lt = v.sg / (w * eps)
  const re = 1,
    im = -lt,
    mag = Math.hypot(re, im),
    ang = Math.atan2(im, re),
    sr = Math.sqrt(mag) * Math.cos(ang / 2),
    si = Math.sqrt(mag) * Math.sin(ang / 2)
  const k0 = w * Math.sqrt(mu * eps),
    beta = k0 * sr
  const al = Math.abs(k0 * si),
    lam = (2 * Math.PI) / beta,
    vp = w / beta,
    eta = Math.sqrt(mu / eps) / Math.pow(1 + lt * lt, 0.25),
    dl = al > 0 ? 1 / al : Infinity
  const zmax = Math.min(dl === Infinity ? 4 * lam : 3 * dl, 6 * lam)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, tm: number) => {
    const zs = lin(0, zmax, 300),
      tt = ((tm * 1e-9 * 0 + tm) * 2 * Math.PI) / 5
    plots(g, W, H, [
      {
        curves: [
          {
            x: zs,
            y: zs.map((z) => Math.exp(-al * z) * Math.cos(tt - beta * z)),
            color: C.orange,
            label: 'E(z,t)/E0',
          },
          { x: zs, y: zs.map((z) => Math.exp(-al * z)), color: C.axis, label: 'envelope' },
          { x: zs, y: zs.map((z) => -Math.exp(-al * z)), color: C.axis, label: '' },
        ],
        opts: { xlabel: 'distance z [m]', ylabel: 'E / E0', xr: [0, zmax], yr: [-1.1, 1.1] },
      },
    ])
  }
  return (
    <Lab2D
      title="Plane wave in a lossy medium"
      sub="attenuation constant, phase constant, wavelength and wave impedance; E(z, t) animated"
      draw={draw}
      animate
      readout={`\\tan\\delta=\\dfrac\\sigma{\\omega\\varepsilon}=${fmt(lt, 3)}\\quad \\alpha=${fmt(al, 3)}\\ \\text{Np/m}\\quad \\beta=${fmt(beta, 2)}\\ \\text{rad/m}\\quad \\lambda=${fmt(lam, 3)}\\ \\text{m}\\quad v_p=${fmt(vp / 1e8, 3)}\\times10^8\\ \\text{m/s}\\quad |\\eta|=${fmt(eta, 1)}\\ \\Omega\\quad \\delta=${dl === Infinity ? '\\\\infty' : fmt(dl, 3)}\\ \\text{m}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="f"
            label={'f'}
            name="frequency"
            def="Frequency of the wave. At a higher frequency the same material behaves more like a dielectric and less like a conductor."
            min={1}
            max={1000}
            step={1}
            unit=" MHz"
          />
          <Sl
            v={v}
            set={set}
            k="er"
            label={'\\varepsilon_r'}
            name="relative permittivity"
            def="Permittivity of the medium divided by that of free space. A higher value slows the wave and shortens the wavelength."
            min={1}
            max={80}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="mr"
            label={'\\mu_r'}
            name="relative permeability"
            def="Permeability of the medium divided by that of free space. It is 1 for non-magnetic materials."
            min={1}
            max={10}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="sg"
            label={'\\sigma'}
            name="conductivity"
            def="How well the medium conducts current. Conduction turns wave energy into heat, so the wave dies out with distance."
            min={0}
            max={5}
            step={0.005}
            unit=" S/m"
          />
          <Note>
            {
              'A uniform plane wave in a medium with complex permittivity ε(1 − j σ/ωε) has propagation constant γ = α + jβ = jω sqrt(μ ε (1 − j σ/ωε)). The loss tangent σ/ωε decides the behaviour: much less than 1 is a good dielectric (α ≈ (σ/2) sqrt(μ/ε), small, β near ω sqrt(με)); much greater than 1 is a good conductor (α ≈ β ≈ sqrt(π f μ σ), the skin effect with δ = 1/α). The wave impedance is E/H = sqrt(μ/ε)/(1 − jσ/ωε)^(1/2), whose magnitude is shown. Set σ = 0 for the lossless wave: v = 1/sqrt(με), no decay.'
            }
          </Note>
        </>
      }
    />
  )
}
