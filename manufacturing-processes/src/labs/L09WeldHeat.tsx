import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09WeldHeat() {
  const [v, set] = useVals({ V: 25, I: 200, s: 5, eta: 0.8, t: 6 })
  const Hn = (v.eta * v.V * v.I) / v.s,
    rc = 0.0037,
    T0 = 25,
    Tm = 1500
  const Tp = (y: number) => T0 + 1 / ((4.13 * rc * v.t * y) / Hn + 1 / (Tm - T0)),
    yHaz = (Hn * (1 / (723 - T0) - 1 / (Tm - T0))) / (4.13 * rc * v.t),
    ys = lin(0.5, 25, 80)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ys, y: ys.map(Tp), color: C.red, label: 'peak temperature' },
          { x: [0.5, 25], y: [723, 723], color: C.blue, label: '723 °C (A1)' },
        ],
        opts: {
          xlabel: 'distance from weld line y [mm]',
          ylabel: 'peak temperature [°C]',
          xr: [0.5, 25],
          yr: [0, 1600],
        },
        mark: [Math.min(yHaz, 25), 723],
      },
    ])
  }
  return (
    <Lab2D
      title="Arc welding: heat input and the heat-affected zone"
      sub="peak temperature against distance from the weld line (thin plate, Adams equation)"
      draw={draw}
      readout={`H_{net}=\\dfrac{\\eta VI}{v}=${fmt(Hn, 0)}\\ \\text{J/mm}\\quad \\dfrac1{T_p-T_0}=\\dfrac{4.13\\rho ctY}{H_{net}}+\\dfrac1{T_m-T_0}\\quad \\text{HAZ half-width to }723^\\circ\\text{C}\\approx${fmt(yHaz, 1)}\\ \\text{mm}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="V"
            label={'V'}
            name="arc voltage"
            def="Voltage across the arc. With the current it gives the electrical power."
            min={15}
            max={40}
            step={1}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="I"
            label={'I'}
            name="welding current"
            def="Current through the arc. More current gives more heat and a wider heat-affected zone."
            min={50}
            max={400}
            step={10}
            unit=" A"
          />
          <Sl
            v={v}
            set={set}
            k="s"
            label={'v'}
            name="travel speed"
            def="Speed of the arc along the joint. Faster travel puts less heat into each millimetre."
            min={2}
            max={15}
            step={0.5}
            unit=" mm/s"
          />
          <Sl
            v={v}
            set={set}
            k="eta"
            label={'\\eta'}
            name="heat-transfer efficiency"
            def="Fraction of the arc power that enters the workpiece. The rest is lost to the surroundings."
            min={0.4}
            max={0.95}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="t"
            label={'t'}
            name="plate thickness"
            def="Thickness of the plates. A thicker plate carries heat away, so the heat-affected zone is narrower."
            min={2}
            max={15}
            step={0.5}
            unit=" mm"
          />
          <Note>
            {
              'Heat input per unit length of weld H = η V I / v governs how much metal is heated. A slow travel speed or high power gives a wide HAZ and a slow cooling rate, which means coarse grains and softening; fast travel gives a narrow HAZ and fast cooling, which can produce hard martensite in steel. The thin-plate form of the Rosenthal solution gives the peak temperature at distance y; the plot shows where the metal reached the lower critical temperature (723 °C), taken as the HAZ edge. Steel properties rho c = 0.0037 J/mm³K, melting 1500 °C, preheat 25 °C.'
            }
          </Note>
        </>
      }
    />
  )
}
