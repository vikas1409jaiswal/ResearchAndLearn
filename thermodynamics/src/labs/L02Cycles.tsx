import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

type Cyc = 'otto' | 'diesel' | 'brayton' | 'carnot'
export default function L02Cycles() {
  const [cyc, setCyc] = useState<Cyc>('otto')
  const [rc, setRc] = useState(9),
    [rcut, setRcut] = useState(2),
    [Th, setTh] = useState(900),
    [Tc, setTc] = useState(300)
  const g_ = 1.4
  const eta =
    cyc === 'otto'
      ? 1 - Math.pow(rc, 1 - g_)
      : cyc === 'diesel'
        ? 1 - (Math.pow(rcut, g_) - 1) / (g_ * (rcut - 1) * Math.pow(rc, g_ - 1))
        : cyc === 'brayton'
          ? 1 - Math.pow(rc, (1 - g_) / g_)
          : 1 - Tc / Th
  const label = cyc === 'otto' ? 'r' : cyc === 'diesel' ? 'r' : cyc === 'brayton' ? 'r_p' : ''
  const pts = (): { x: number[]; y: number[] } => {
    const x: number[] = [],
      y: number[] = [],
      V1 = 1,
      P1 = 1
    const add = (v: number, p: number) => {
      x.push(v)
      y.push(p)
    }
    const adi = (va: number, pa: number, vb: number) => {
      for (let k = 0; k <= 30; k++) {
        const v = va + ((vb - va) * k) / 30
        add(v, pa * Math.pow(va / v, g_))
      }
    }
    if (cyc === 'otto') {
      const V2 = V1 / rc
      adi(V1, P1, V2)
      const p2 = P1 * Math.pow(rc, g_),
        p3 = p2 * 3
      add(V2, p3)
      adi(V2, p3, V1)
      add(V1, P1)
    } else if (cyc === 'diesel') {
      const V2 = V1 / rc,
        p2 = P1 * Math.pow(rc, g_)
      adi(V1, P1, V2)
      const V3 = V2 * rcut
      add(V3, p2)
      adi(V3, p2, V1)
      add(V1, P1)
    } else if (cyc === 'brayton') {
      const P2 = P1 * rc
      for (let k = 0; k <= 30; k++) {
        const p = P1 + ((P2 - P1) * k) / 30
        add(V1 * Math.pow(P1 / p, 1 / g_), p)
      }
      const V3 = V1 * Math.pow(P1 / P2, 1 / g_) * 2.4
      add(V3, P2)
      for (let k = 0; k <= 30; k++) {
        const p = P2 + ((P1 - P2) * k) / 30
        add(V3 * Math.pow(P2 / p, 1 / g_), p)
      }
      add(V1, P1)
    } else {
      const Vb = 1.6,
        Pb = 4,
        Vc = Vb * 1.7
      for (let k = 0; k <= 30; k++) {
        const v = V1 + ((Vb - V1) * k) / 30
        add(v, (Pb * Vb) / v)
      }
      adi(Vb, Pb, Vc)
      const Pd = (Pb * Math.pow(Vb, g_)) / Math.pow(Vc, g_),
        Vd = Vc * 0.55 * (1 + 0)
      for (let k = 0; k <= 30; k++) {
        const v = Vc + ((Vd - Vc) * k) / 30
        add(v, (Pd * Vc) / v)
      }
      add(V1, P1)
    }
    return { x, y }
  }
  const P = pts()
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const xm = Math.max(...P.x) * 1.1,
      ym = Math.max(...P.y) * 1.1
    const { X, Y } = plotBox(g, { x: 60, y: 20, w: W - 90, h: H - 70 }, [{ x: P.x, y: P.y, color: C.blue }], {
      xr: [0, xm],
      yr: [0, ym],
      xlabel: 'V (relative)',
      ylabel: 'P (relative)',
    })
    g.fillStyle = 'rgba(91,140,255,.2)'
    g.beginPath()
    P.x.forEach((v, i) => (i ? g.lineTo(X(v), Y(P.y[i])) : g.moveTo(X(v), Y(P.y[i]))))
    g.closePath()
    g.fill()
  }
  return (
    <Lab2D
      title="Heat-engine cycles — efficiency vs design parameters"
      sub="enclosed area = net work per cycle"
      draw={draw}
      readout={`\\eta=${cyc === 'otto' ? `1-\\dfrac1{r^{\\gamma-1}}` : cyc === 'diesel' ? `1-\\dfrac{r_c^{\\gamma}-1}{\\gamma(r_c-1)\\,r^{\\gamma-1}}` : cyc === 'brayton' ? `1-\\dfrac{1}{r_p^{(\\gamma-1)/\\gamma}}` : `1-\\dfrac{T_c}{T_h}`}=${(eta * 100).toFixed(1)}\\%\\ (\\gamma=1.4)`}
      controls={
        <>
          <Choice
            label="Cycle"
            value={cyc}
            options={[
              ['otto', 'Otto (petrol)'],
              ['diesel', 'Diesel'],
              ['brayton', 'Brayton (gas turbine)'],
              ['carnot', 'Carnot'],
            ]}
            onChange={setCyc}
          />
          {cyc !== 'carnot' && (
            <Slider
              label={label}
              value={rc}
              min={cyc === 'brayton' ? 2 : 4}
              max={cyc === 'brayton' ? 30 : 24}
              step={0.5}
              unit=""
              name={cyc === 'brayton' ? 'pressure ratio' : 'compression ratio'}
              def="Higher ratio raises the mean temperature at which heat is added, so efficiency rises (with diminishing returns)."
              onChange={setRc}
            />
          )}
          {cyc === 'diesel' && (
            <Slider
              label="r_c"
              value={rcut}
              min={1.2}
              max={4}
              step={0.1}
              unit=""
              name="cut-off ratio"
              def="V3/V2: how long fuel burns at constant pressure. Larger cut-off lowers efficiency."
              onChange={setRcut}
            />
          )}
          {cyc === 'carnot' && (
            <>
              <Slider
                label="T_h"
                value={Th}
                min={400}
                max={1800}
                step={20}
                unit=" K"
                name="hot reservoir"
                def="Source temperature."
                onChange={setTh}
              />
              <Slider
                label="T_c"
                value={Tc}
                min={250}
                max={500}
                step={10}
                unit=" K"
                name="cold reservoir"
                def="Sink temperature."
                onChange={setTc}
              />
            </>
          )}
          <Note>
            No real cycle beats Carnot between the same temperature limits. Otto and Diesel efficiency depend
            on the compression ratio; Diesel runs higher r (no knock, air only compressed) but suffers from
            the finite cut-off.
          </Note>
        </>
      }
    />
  )
}
