import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L09Knock() {
  const [v, set] = useVals({ r: 10, sa: 25, du: 50, ON: 95, N: 3000 })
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
    dtd = 0.5 / (6 * v.N),
    integ: number[] = []
  let s = 0,
    kn = -999
  rn.th.forEach((t, i) => {
    const Tu = 330 * rn.pp[i] ** ((gm - 1) / gm),
      pa = rn.pp[i] / 1.013,
      tau = 17.68e-3 * (v.ON / 100) ** 3.402 * pa ** -1.7 * Math.exp(3800 / Tu)
    if (rn.xb[i] < 0.95) s += dtd / tau
    integ.push(s)
    if (s >= 1 && kn === -999) kn = t
  })
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: rn.th, y: rn.pp, color: C.red, label: 'pressure [bar]' }],
        opts: { xlabel: 'crank angle [deg from TDC]', ylabel: 'pressure [bar]', xr: [-90, 90] },
        mark: [rn.thp, rn.pmax],
      },
      {
        curves: [
          { x: rn.th, y: integ.map((q) => Math.min(q, 2)), color: C.orange, label: 'Livengood integral' },
          { x: [-90, 90], y: [1, 1], color: C.red, label: 'knock limit = 1' },
        ],
        opts: { xlabel: 'crank angle [deg from TDC]', ylabel: '∫dt/τ', xr: [-90, 90], yr: [0, 2] },
      },
    ])
  }
  return (
    <Lab2D
      title="Knock: the Livengood–Wu integral"
      sub="the end gas auto-ignites when ∫ dt/τ reaches 1; octane number lengthens the delay τ"
      draw={draw}
      readout={`\\tau=17.68\\Big(\\dfrac{ON}{100}\\Big)^{3.402}p^{-1.7}e^{3800/T_u}\\ \\text{ms}\\quad \\int\\dfrac{dt}\\tau=${fmt(integ[integ.length - 1], 2)}\\quad ${kn > -999 ? '\\\\text{KNOCK at }' + fmt(kn, 0) + '^\\\\circ' : '\\\\text{no knock}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="r"
            label={'r'}
            name="compression ratio"
            def="Cylinder volume at bottom dead centre divided by that at top dead centre. A higher ratio makes the end gas hotter and knock more likely."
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
            name="spark advance (° BTDC)"
            def="Crank angle before top dead centre at which the spark fires. Retarding the spark is the usual way to stop knock."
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
            def="Crank angle from the spark until almost all of the charge has burned. The end gas must not auto-ignite within it."
            min={30}
            max={80}
            step={1}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="ON"
            label={'ON'}
            name="octane number"
            def="Resistance of the fuel to auto-ignition. A higher number gives a longer ignition delay."
            min={80}
            max={110}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="engine speed"
            def="Speed of the crankshaft. At higher speed the end gas has less time to auto-ignite."
            min={1000}
            max={6000}
            step={100}
            unit=" rpm"
          />
          <Note>
            {
              'The unburned end gas is compressed by the flame front and its temperature and pressure rise. The Douaud–Eyzat correlation gives the auto-ignition delay τ at those conditions; knock starts when the integral of dt/τ over the history reaches 1 (Livengood–Wu). A higher octane number lengthens τ; higher compression ratio, more spark advance (higher pressure early) or lower speed (more time) shorten the margin. Raise r until the integral crosses 1: that is the knock-limited compression ratio, which is why petrol engines stay near 10 to 12. End-gas temperature taken from isentropic compression of the 330 K charge.'
            }
          </Note>
        </>
      }
    />
  )
}
