import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09Lewis() {
  const [v, set] = useVals({ P: 5, n: 1000, m: 3, N: 24, F: 30 })
  const Yt: [number, number][] = [
    [12, 0.245],
    [15, 0.289],
    [20, 0.322],
    [30, 0.358],
    [50, 0.408],
    [100, 0.446],
  ]
  const Y = (n: number) => {
    if (n <= 12) return 0.245
    for (let i = 1; i < Yt.length; i++)
      if (n <= Yt[i][0])
        return Yt[i - 1][1] + ((n - Yt[i - 1][0]) / (Yt[i][0] - Yt[i - 1][0])) * (Yt[i][1] - Yt[i - 1][1])
    return 0.446
  }
  const sig = (m: number, N: number) => {
    const d = m * N,
      vv = (Math.PI * (d / 1000) * v.n) / 60,
      Wt = (v.P * 1000) / vv
    return (((6.1 + vv) / 6.1) * Wt) / (v.F * m * Y(N))
  }
  const d0 = v.m * v.N,
    v0 = (Math.PI * (d0 / 1000) * v.n) / 60,
    Wt0 = (v.P * 1000) / v0,
    s0 = sig(v.m, v.N)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ms = lin(1, 8, 80),
      Ns = lin(12, 100, 80)
    plots(g, W, H, [
      {
        curves: [{ x: ms, y: ms.map((m) => sig(m, v.N)), color: C.orange, label: 'σ vs module' }],
        opts: { xlabel: 'module m [mm]', ylabel: 'bending stress [MPa]', xr: [1, 8], yr: [0, 400] },
        mark: [v.m, s0],
      },
      {
        curves: [{ x: Ns, y: Ns.map((N) => sig(v.m, N)), color: C.blue, label: 'σ vs teeth' }],
        opts: { xlabel: 'teeth N', ylabel: 'bending stress [MPa]', xr: [12, 100], yr: [0, 400] },
        mark: [v.N, s0],
      },
    ])
  }
  return (
    <Lab2D
      title="Spur gear bending stress (Lewis equation)"
      sub="tooth treated as a cantilever beam: σ = K_v W_t / (F m Y)"
      draw={draw}
      readout={`d=mN=${fmt(d0, 0)}\\ \\text{mm}\\quad v=${fmt(v0, 2)}\\ \\text{m/s}\\quad W_t=\\dfrac Pv=${fmt(Wt0, 0)}\\ \\text{N}\\quad K_v=\\dfrac{6.1+v}{6.1}=${fmt((6.1 + v0) / 6.1, 2)}\\quad \\sigma=\\dfrac{K_vW_t}{FmY}=${fmt(s0, 1)}\\ \\text{MPa}\\ (Y=${fmt(Y(v.N), 3)})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="P"
            label={'P'}
            name="transmitted power"
            def="Power carried by the gear pair. At a given speed the tooth force is proportional to it."
            min={1}
            max={50}
            step={1}
            unit=" kW"
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label={'n'}
            name="gear speed"
            def="Speed of the gear. At the same power, a faster gear has a smaller tooth force but a larger dynamic factor."
            min={100}
            max={3000}
            step={50}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="m"
            label={'m'}
            name="module"
            def="Pitch diameter divided by the number of teeth. A larger module means thicker, stronger teeth."
            min={1}
            max={8}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="number of teeth"
            def="Teeth on the gear. More teeth give a larger diameter, a smaller tooth force and a better form factor."
            min={12}
            max={100}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="F"
            label={'F'}
            name="face width"
            def="Length of the tooth along the gear axis. Bending stress is inversely proportional to it."
            min={10}
            max={80}
            step={1}
            unit=" mm"
          />
          <Note>
            {
              'The Lewis equation treats a tooth as a cantilever loaded at the tip by the tangential force Wt, with the form factor Y (0.322 for 20 teeth, 20° full depth) packing the tooth shape. The velocity factor Kv = (6.1 + v)/6.1 (cut or milled teeth) accounts for dynamic load. Stress falls inversely with the module and face width, and also falls with more teeth for a given module, since Y rises. Modern AGMA design adds overload, size, load-distribution and geometry factors and also checks surface (pitting) stress.'
            }
          </Note>
        </>
      }
    />
  )
}
