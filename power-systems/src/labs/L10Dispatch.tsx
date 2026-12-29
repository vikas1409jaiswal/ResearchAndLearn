import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L10Dispatch() {
  const [v, set] = useVals({ Pd: 500, b1: 8, b2: 7.5, b3: 9 })
  const G = [
      { c: 0.008, lo: 50, hi: 300 },
      { c: 0.01, lo: 50, hi: 250 },
      { c: 0.007, lo: 50, hi: 300 },
    ],
    bs = [v.b1, v.b2, v.b3]
  const out = (lam: number) => G.map((q, i) => Math.min(q.hi, Math.max(q.lo, (lam - bs[i]) / (2 * q.c)))),
    tot = (lam: number) => out(lam).reduce((s, x) => s + x, 0)
  const Pdd = Math.min(Math.max(v.Pd, 150), 850)
  let lo = 0,
    hi = 40
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2
    if (tot(mid) < Pdd) lo = mid
    else hi = mid
  }
  const lam = (lo + hi) / 2,
    P = out(lam)
  const cost = (ps: number[]) => ps.reduce((s, x, i) => s + bs[i] * x + G[i].c * x * x, 0),
    eq = [Pdd / 3, Pdd / 3, Pdd / 3],
    saving = cost(eq) - cost(P)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ps = lin(50, 300, 60),
      cols = [C.blue, C.orange, C.green]
    plots(g, W, H, [
      {
        curves: G.map((q, i) => ({
          x: ps.filter((p) => p <= q.hi),
          y: ps.filter((p) => p <= q.hi).map((p) => bs[i] + 2 * q.c * p),
          color: cols[i],
          label: 'unit ' + (i + 1),
        })).concat([{ x: [50, 300], y: [lam, lam], color: C.red, label: 'λ' }]),
        opts: { xlabel: 'unit output P [MW]', ylabel: 'incremental cost [$/MWh]', xr: [50, 300] },
        mark: [P[0], lam],
      },
    ])
  }
  return (
    <Lab2D
      title="Economic dispatch of three generators"
      sub="equal incremental cost λ shares the load at minimum fuel cost"
      draw={draw}
      readout={`\\dfrac{dC_i}{dP_i}=b_i+2c_iP_i=\\lambda=${fmt(lam, 2)}\\ \\$/\\text{MWh}\\quad P_1,P_2,P_3=${fmt(P[0], 0)},\\ ${fmt(P[1], 0)},\\ ${fmt(P[2], 0)}\\ \\text{MW}\\quad \\text{saving vs equal split}=${fmt(saving, 0)}\\ \\$/\\text{h}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Pd"
            label={'P_D'}
            name="total demand"
            def="Power the three units must supply together."
            min={150}
            max={850}
            step={10}
            unit=" MW"
          />
          <Sl
            v={v}
            set={set}
            k="b1"
            label={'b_1'}
            name="unit 1 linear cost term"
            def="Constant part b of the incremental cost b + 2cP of unit 1. A cheaper unit is given more load."
            min={6}
            max={12}
            step={0.1}
            unit=" $/MWh"
          />
          <Sl
            v={v}
            set={set}
            k="b2"
            label={'b_2'}
            name="unit 2 linear cost term"
            def="Constant part b of the incremental cost b + 2cP of unit 2. A cheaper unit is given more load."
            min={6}
            max={12}
            step={0.1}
            unit=" $/MWh"
          />
          <Sl
            v={v}
            set={set}
            k="b3"
            label={'b_3'}
            name="unit 3 linear cost term"
            def="Constant part b of the incremental cost b + 2cP of unit 3. A cheaper unit is given more load."
            min={6}
            max={12}
            step={0.1}
            unit=" $/MWh"
          />
          <Note>
            {
              'To minimise total cost sum C_i(P_i) subject to sum P_i = demand, the generators should run at equal incremental cost: b_i + 2 c_i P_i = λ (neglecting losses and limits); units that hit a limit are held at it and the rest share the remainder. λ is found by bisection on the load balance. The saving against an equal split grows when the units differ. Quadratic cost curves with a_i omitted (fixed costs do not affect the dispatch); limits 50 to 250/300 MW.'
            }
          </Note>
        </>
      }
    />
  )
}
