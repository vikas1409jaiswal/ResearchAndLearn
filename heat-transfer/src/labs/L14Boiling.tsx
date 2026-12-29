import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L14Boiling() {
  const [v, set] = useVals({ qf: 500, Csf: 0.013 })
  const chf = 1.107e6,
    a = 138.4 * (0.013 / v.Csf) ** 3,
    dTc = Math.cbrt(chf / a),
    dTL = 150,
    qmin = 150 * dTL
  const qOf = (dt: number) =>
    dt <= dTc
      ? a * dt ** 3
      : dt < dTL
        ? Math.exp(
            Math.log(chf) +
              ((Math.log(qmin) - Math.log(chf)) * (Math.log(dt) - Math.log(dTc))) /
                (Math.log(dTL) - Math.log(dTc)),
          )
        : 150 * dt
  const q = v.qf * 1000,
    burn = q > chf,
    dT = burn ? q / 150 : Math.cbrt(q / a)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ds = lin(0, 3, 160).map((e) => 10 ** e)
    plots(g, W, H, [
      {
        curves: [
          { x: ds, y: ds.map(qOf), color: C.orange, label: 'q″(ΔTe)' },
          { x: [1, 1000], y: [chf, chf], color: C.red, label: 'q″max' },
        ],
        opts: {
          xlabel: 'excess temperature ΔTe [K]',
          ylabel: 'heat flux [W/m²]',
          logx: true,
          logy: true,
          xr: [1, 1000],
          yr: [1e3, 1e7],
        },
        mark: [dT, q],
      },
    ])
  }
  return (
    <Lab2D
      title="Pool boiling curve (Nukiyama)"
      sub="water at 1 atm: nucleate boiling, critical heat flux, film boiling"
      draw={draw}
      readout={`q''_{max}=0.131h_{fg}\\rho_v^{1/2}[\\sigma g(\\rho_l-\\rho_v)]^{1/4}\\approx${fmt(chf / 1000, 0)}\\ \\text{kW/m}^2\\quad \\Delta T_e=${fmt(dT, 1)}\\ \\text{K}${burn ? '\\\\ \\\\text{BURNOUT: jumps to film boiling}' : ''}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="qf"
            label={'q^{\\prime\\prime}'}
            name="imposed heat flux"
            def="Heat supplied per unit area of the heater, for example electrically. Above the critical heat flux the surface jumps to film boiling."
            min={10}
            max={2000}
            step={10}
            unit=" kW/m²"
          />
          <Sl
            v={v}
            set={set}
            k="Csf"
            label={'C_{sf}'}
            name="surface–fluid constant"
            def="Empirical Rohsenow constant for a pair of surface and liquid. A smaller value means the same flux needs less excess temperature."
            min={0.006}
            max={0.02}
            step={0.001}
            unit=""
          />
          <Note>
            {
              'In nucleate boiling the heat flux rises as roughly the cube of excess temperature (Rohsenow). It peaks at the critical heat flux (Zuber), about 1.1 MW/m² for water at 1 atm. Beyond that a vapour blanket forms (transition, then film boiling), and the flux is lower for the same temperature. With electrically or nuclear-controlled heat flux you cannot follow the falling part: at q″max the surface temperature jumps to the film-boiling branch, hundreds of kelvin hotter (burnout). Csf shifts the nucleate branch with surface finish.'
            }
          </Note>
        </>
      }
    />
  )
}
