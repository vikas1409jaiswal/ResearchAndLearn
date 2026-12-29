import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08SICombustion() {
  const [v, set] = useVals({ r: 10, sa: 20, du: 50 })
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
  const rn = run(-v.sa, v.du),
    sas = lin(0, 50, 25),
    imeps = sas.map((s) => run(-s, v.du).imep / 1e5),
    mbtI = imeps.indexOf(Math.max(...imeps)),
    mbt = sas[mbtI]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: rn.th, y: rn.pp, color: C.red, label: 'cylinder pressure [bar]' }],
        opts: { xlabel: 'crank angle [deg from TDC]', ylabel: 'pressure [bar]', xr: [-90, 90] },
        mark: [rn.thp, rn.pmax],
      },
      {
        curves: [{ x: sas, y: imeps, color: C.orange, label: 'IMEP vs spark advance' }],
        opts: { xlabel: 'spark advance [° BTDC]', ylabel: 'gross IMEP [bar]', xr: [0, 50] },
        mark: [v.sa, rn.imep / 1e5],
      },
    ])
  }
  return (
    <Lab2D
      title="Spark-ignition combustion: pressure trace and spark timing"
      sub="single-zone model with a Wiebe burn: find MBT (minimum advance for best torque)"
      draw={draw}
      readout={`p_{max}=${fmt(rn.pmax, 1)}\\ \\text{bar at}\\ ${fmt(rn.thp, 0)}^\\circ\\quad \\text{IMEP}_g=${fmt(rn.imep / 1e5, 2)}\\ \\text{bar}\\quad \\eta_{ind}=${fmt(rn.eta, 3)}\\quad \\text{MBT}\\approx${fmt(mbt, 0)}^\\circ\\ \\text{BTDC}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r"
            label={'r'}
            name="compression ratio"
            def="Cylinder volume at bottom dead centre divided by that at top dead centre. A higher ratio raises pressure and efficiency."
            min={6}
            max={14}
            step={0.5}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="sa"
            label={'\\theta_s'}
            name="spark advance (° before TDC)"
            def="Crank angle before top dead centre at which the spark fires. The advance that gives the most work is called MBT timing."
            min={0}
            max={50}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="du"
            label={'\\Delta\\theta'}
            name="burn duration"
            def="Crank angle from the spark until almost all of the charge has burned. A slower burn needs an earlier spark."
            min={30}
            max={80}
            step={1}
            unit="°"
          />
          <Note>
            {
              'The burn follows the Wiebe function x_b = 1 − exp(−5 ((θ − θs)/Δθ)^3). Too little advance and combustion happens late in the expansion: low pressure, low work. Too much and the pressure rises before TDC, against the piston, and the work is also lower: the best torque is at MBT, where the peak pressure falls about 15° after TDC. Single-zone, γ = 1.3, no heat loss or flame-development delay, 1 bar inlet, charge energy 1.9 MJ/kg (an effective figure which allows for dissociation). Peak-pressure and IMEP values are therefore indicative, not predictions.'
            }
          </Note>
        </>
      }
    />
  )
}
