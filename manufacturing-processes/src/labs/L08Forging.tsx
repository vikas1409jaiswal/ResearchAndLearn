import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08Forging() {
  const [v, set] = useVals({ D0: 50, h0: 75, h: 30, mu: 0.1, K: 500, n: 0.2 })
  const hh = Math.min(v.h, v.h0),
    Ff = (x: number) => {
      const e = Math.log(v.h0 / x),
        D = v.D0 * Math.sqrt(v.h0 / x),
        Y = v.K * Math.max(e, 1e-6) ** v.n,
        A = (Math.PI * D * D) / 4
      return (Y * A * (1 + (0.4 * v.mu * D) / x)) / 1e6
    }
  const e0 = Math.log(v.h0 / hh),
    D1 = v.D0 * Math.sqrt(v.h0 / hh),
    Y0 = v.K * Math.max(e0, 1e-6) ** v.n,
    Kf = 1 + (0.4 * v.mu * D1) / hh,
    xs = lin(Math.max(8, v.h0 * 0.1), v.h0, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: xs, y: xs.map(Ff), color: C.orange, label: 'forging force' }],
        opts: { xlabel: 'current height h [mm]', ylabel: 'force [MN]', xr: [xs[0], v.h0] },
        mark: [hh, Ff(hh)],
      },
    ])
  }
  return (
    <Lab2D
      title="Open-die upset forging and the friction hill"
      sub="force rises sharply as the billet flattens: F = Y_f A (1 + 0.4 μ D / h)"
      draw={draw}
      readout={`\\varepsilon=\\ln\\dfrac{h_0}{h}=${fmt(e0, 2)}\\quad D=D_0\\sqrt{h_0/h}=${fmt(D1, 1)}\\ \\text{mm}\\quad Y_f=K\\varepsilon^n=${fmt(Y0, 0)}\\ \\text{MPa}\\quad K_f=1+\\dfrac{0.4\\mu D}h=${fmt(Kf, 2)}\\quad F=${fmt(Ff(hh), 2)}\\ \\text{MN}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="D0"
            label={'D_0'}
            name="initial diameter"
            def="Diameter of the billet before forging."
            min={20}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="h0"
            label={'h_0'}
            name="initial height"
            def="Height of the billet before forging."
            min={30}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="h"
            label={'h'}
            name="current height"
            def="Height of the billet at this moment. As it falls, both the area and the friction factor grow."
            min={8}
            max={150}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="mu"
            label={'\\mu'}
            name="die friction"
            def="Coefficient of friction between billet and dies. It raises the pressure towards the centre."
            min={0.02}
            max={0.5}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="K"
            label={'K'}
            name="strength coefficient"
            def="True stress at a true strain of 1, in the flow curve Y = Kεⁿ."
            min={300}
            max={800}
            step={20}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="strain-hardening exponent"
            def="Exponent in the flow curve Y = Kεⁿ. A higher value means the metal strengthens more as it deforms."
            min={0.05}
            max={0.4}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'Constant volume gives D = D0 sqrt(h0/h): as the billet is squashed the area grows and so does the contact friction. The ideal force is the flow stress times the instantaneous area; friction between the dies and the work piece adds the multiplier Kf = 1 + 0.4 μ D/h (the friction hill: pressure peaks at the centre). Very flat parts (large D/h) need huge forces; lubricate (low μ), forge hot (low K), or use closed dies for shape. Flow stress is K ε^n at the current strain.'
            }
          </Note>
        </>
      }
    />
  )
}
