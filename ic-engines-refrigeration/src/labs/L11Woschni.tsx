import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L11Woschni() {
  const [v, set] = useVals({ r: 10, N: 3000, Tw: 450, sa: 20 })
  const Rr = 3.5,
    Bo = 0.09,
    St = 0.09,
    Vd = (Math.PI / 4) * Bo * Bo * St,
    Vc = Vd / (v.r - 1),
    gm = 1.3,
    pin = 1.0e5,
    qf = 1.9e6
  const Vol = (t: number) => {
    const a = (t * Math.PI) / 180
    return Vc * (1 + 0.5 * (v.r - 1) * (Rr + 1 - Math.cos(a) - Math.sqrt(Rr * Rr - Math.sin(a) ** 2)))
  }
  const run = (sp: number, du: number) => {
    const th: number[] = [],
      pp: number[] = [],
      xb: number[] = [],
      TT: number[] = []
    let p = pin,
      W = 0,
      pmax = 0,
      thp = 0
    const m = (pin * Vol(-180)) / (287 * 330),
      wb = (t: number) => (t <= sp ? 0 : Math.min(1, 1 - Math.exp(-5 * ((t - sp) / du) ** 3)))
    for (let t = -180; t < 180; t += 0.5) {
      const V1 = Vol(t),
        V2 = Vol(t + 0.5),
        dQ = qf * m * (wb(t + 0.5) - wb(t)),
        p2 = p * (V1 / V2) ** gm + ((gm - 1) * dQ) / V2
      W += 0.5 * (p + p2) * (V2 - V1)
      th.push(t)
      pp.push(p / 1e5)
      xb.push(wb(t))
      TT.push((p * V1) / (m * 287))
      if (p > pmax) {
        pmax = p
        thp = t
      }
      p = p2
    }
    return { th, pp, xb, TT, imep: W / Vd, pmax: pmax / 1e5, thp, m, eta: W / (qf * m) }
  }
  const rn = run(-v.sa, 50),
    Sp = (2 * St * v.N) / 60,
    hh = rn.th.map(
      (_t, i) => 3.26 * Bo ** -0.2 * (rn.pp[i] * 100) ** 0.8 * rn.TT[i] ** -0.55 * (2.28 * Sp) ** 0.8,
    )
  const dt = 0.5 / (6 * v.N)
  let Ql = 0
  let hmax = 0,
    tpk = 0
  rn.th.forEach((t, i) => {
    const A = (Math.PI * Bo * Bo) / 2 + Math.PI * Bo * (Vol(t) / ((Math.PI * Bo * Bo) / 4))
    Ql += hh[i] * A * Math.max(0, rn.TT[i] - v.Tw) * dt
    if (hh[i] > hmax) {
      hmax = hh[i]
      tpk = t
    }
  })
  const frac = (Ql / (qf * rn.m)) * 100
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: rn.th, y: hh, color: C.orange, label: 'h [W/m²K]' }],
        opts: {
          xlabel: 'crank angle [deg from TDC]',
          ylabel: 'heat-transfer coefficient [W/m²K]',
          xr: [-90, 90],
        },
        mark: [tpk, hmax],
      },
      {
        curves: [{ x: rn.th, y: rn.TT, color: C.red, label: 'gas temperature [K]' }],
        opts: { xlabel: 'crank angle [deg from TDC]', ylabel: 'mean gas temperature [K]', xr: [-90, 90] },
      },
    ])
  }
  return (
    <Lab2D
      title="Engine heat transfer: Woschni correlation"
      sub="gas-side heat transfer coefficient over the cycle, with the cycle-average heat loss"
      draw={draw}
      readout={`h=3.26B^{-0.2}p^{0.8}T^{-0.55}w^{0.8}\\quad \\bar S_p=${fmt(Sp, 1)}\\ \\text{m/s}\\quad h_{max}=${fmt(hmax, 0)}\\ \\text{W/m}^2\\text{K}\\ \\text{at}\\ ${fmt(tpk, 0)}^\\circ\\quad Q_{loss}/Q_{in}\\approx${fmt(frac, 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r"
            label={'r'}
            name="compression ratio"
            def="Cylinder volume at bottom dead centre divided by that at top dead centre. Higher pressure raises the heat-transfer coefficient."
            min={6}
            max={14}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="engine speed"
            def="Speed of the crankshaft. It raises the gas velocity, but leaves less time in each cycle for heat loss."
            min={1000}
            max={6000}
            step={100}
            unit=" rpm"
          />
          <Sl
            v={v}
            set={set}
            k="Tw"
            label={'T_w'}
            name="wall temperature"
            def="Mean temperature of the head, piston and cylinder surfaces. Heat flows to them while the gas is hotter."
            min={350}
            max={550}
            step={10}
            unit=" K"
          />
          <Sl
            v={v}
            set={set}
            k="sa"
            label={'\\theta_s'}
            name="spark advance (° BTDC)"
            def="Crank angle before top dead centre at which the spark fires. More advance raises the peak pressure and the heat loss."
            min={0}
            max={40}
            step={1}
            unit="°"
          />
          <Note>
            {
              'Woschni’s correlation gives the convective coefficient from the bore B (m), pressure p (kPa), mean gas temperature T (K) and a characteristic velocity w = 2.28 mean piston speed. It peaks shortly after TDC when pressure and temperature are highest; the instantaneous heat flux is h (T − Tw) over the changing wall area (head, piston, liner). Higher speed shortens the time available so the fractional heat loss per cycle falls, while it rises with a cooler wall or a higher compression ratio (larger surface-to-volume at TDC). The heat lost is about 15 to 25 % of the fuel energy in real engines, in the same range as the model prediction.'
            }
          </Note>
        </>
      }
    />
  )
}
