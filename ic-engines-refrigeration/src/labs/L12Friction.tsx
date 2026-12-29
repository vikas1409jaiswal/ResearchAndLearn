import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Friction() {
  const [v, set] = useVals({ im: 10, a: 0.97, b: 0.15, c: 0.05, Vd: 2, N: 3000 })
  const fm = (n: number) => v.a + v.b * (n / 1000) + v.c * (n / 1000) ** 2,
    ns = lin(800, 7000, 120),
    bm = (n: number) => v.im - fm(n),
    Pb = (n: number) => (((bm(n) * v.Vd * 100) / (4 * Math.PI)) * ((2 * Math.PI * n) / 60)) / 1000,
    em = bm(v.N) / v.im,
    Tq = (bm(v.N) * v.Vd * 100) / (4 * Math.PI)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ns, y: ns.map(fm), color: C.red, label: 'fmep' },
          { x: ns, y: ns.map(bm), color: C.blue, label: 'bmep' },
        ],
        opts: { xlabel: 'speed N [rpm]', ylabel: 'pressure [bar]', xr: [800, 7000] },
        mark: [v.N, bm(v.N)],
      },
      {
        curves: [{ x: ns, y: ns.map(Pb), color: C.orange, label: 'brake power [kW]' }],
        opts: { xlabel: 'speed N [rpm]', ylabel: 'brake power [kW]', xr: [800, 7000] },
        mark: [v.N, Pb(v.N)],
      },
    ])
  }
  return (
    <Lab2D
      title="Friction and mechanical efficiency"
      sub="FMEP grows with speed; brake power peaks below the speed of maximum indicated power"
      draw={draw}
      readout={`\\text{bmep}=\\text{imep}-\\text{fmep}=${fmt(bm(v.N), 2)}\\ \\text{bar}\\quad \\eta_m=\\dfrac{\\text{bmep}}{\\text{imep}}=${fmt(em, 3)}\\quad T=${fmt(Tq, 1)}\\ \\text{N·m}\\quad P_b=${fmt(Pb(v.N), 1)}\\ \\text{kW}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="im"
            label={'imep'}
            name="indicated mean effective pressure"
            def="Work done by the gas on the piston in each cycle, divided by the displaced volume."
            min={6}
            max={14}
            step={0.5}
            unit=" bar"
          />
          <Sl
            v={v}
            set={set}
            k="a"
            label={'a'}
            name="constant friction term"
            def="Part of the friction mean effective pressure that does not depend on speed."
            min={0.5}
            max={1.5}
            step={0.05}
            unit=" bar"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label={'b'}
            name="linear speed term"
            def="Friction mean effective pressure added for each 1000 rpm, as in oil-film friction."
            min={0.05}
            max={0.3}
            step={0.01}
            unit=" bar"
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label={'c'}
            name="quadratic speed term"
            def="Friction mean effective pressure that grows with the square of speed, as in pumping losses. It is the value at 1000 rpm."
            min={0.01}
            max={0.1}
            step={0.005}
            unit=" bar"
          />
          <Sl
            v={v}
            set={set}
            k="Vd"
            label={'V_d'}
            name="displacement"
            def="Volume swept by all pistons in one stroke. Torque and power are proportional to it."
            min={0.5}
            max={3}
            step={0.1}
            unit=" L"
          />
          <Sl
            v={v}
            set={set}
            k="N"
            label={'N'}
            name="engine speed"
            def="Speed of the crankshaft. Friction rises with it, so brake power reaches a peak and then falls."
            min={800}
            max={7000}
            step={100}
            unit=" rpm"
          />
          <Note>
            {
              'Friction mean effective pressure (fmep) accounts for rubbing friction (piston rings and skirt, bearings, valve train) and the pumping and accessory losses. A form fmep = a + b (N/1000) + c (N/1000)² fits the data of 4-stroke SI engines; here the default coefficients are for illustration and you can adjust them. Mechanical efficiency ηm = bmep/imep falls as speed rises (at part load it falls much faster because imep is lower while friction is nearly the same). Torque = bmep Vd/(4π), power = torque × speed.'
            }
          </Note>
        </>
      }
    />
  )
}
