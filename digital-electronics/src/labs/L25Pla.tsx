import { useMemo } from 'react'
import { LabShell } from '@shared/components/Lab'
import { Choice, Note } from '@shared/components/Controls'
import { impTerm, qm, type Imp } from '../lib/qm'
import { useVals } from '@shared/vals'

interface Fn {
  n: number
  names: string
  outs: string[]
  f: (x: number) => number[]
  dc?: (x: number) => boolean
}
const FNS: Record<string, Fn> = {
  fa: {
    n: 3,
    names: 'ABC',
    outs: ['S', 'Cout'],
    f: (x) => [
      (x & 1) ^ ((x >> 1) & 1) ^ ((x >> 2) & 1),
      (x & 1) + ((x >> 1) & 1) + ((x >> 2) & 1) >= 2 ? 1 : 0,
    ],
  },
  ex3: {
    n: 4,
    names: 'ABCD',
    outs: ['W', 'X', 'Y', 'Z'],
    f: (x) => {
      const e = (x + 3) & 15
      return [(e >> 3) & 1, (e >> 2) & 1, (e >> 1) & 1, e & 1]
    },
    dc: (x) => x > 9,
  },
  g2b: {
    n: 4,
    names: 'ABCD',
    outs: ['B3', 'B2', 'B1', 'B0'],
    f: (x) => {
      const b3 = (x >> 3) & 1,
        b2 = b3 ^ ((x >> 2) & 1),
        b1 = b2 ^ ((x >> 1) & 1),
        b0 = b1 ^ (x & 1)
      return [b3, b2, b1, b0]
    },
  },
}
export default function L25Pla() {
  const [v, set] = useVals({ fn: 'fa' })
  const fn = FNS[v.fn]
  const r = useMemo(() => {
    const per = fn.outs.map((_, o) => {
      const ones: number[] = [],
        dcs: number[] = []
      for (let x = 0; x < 1 << fn.n; x++) {
        if (fn.dc?.(x)) dcs.push(x)
        else if (fn.f(x)[o]) ones.push(x)
      }
      return qm(fn.n, ones, dcs).cover
    })
    const prods: Imp[] = []
    per.forEach((c) =>
      c.forEach((p) => {
        if (!prods.some((q) => q.val === p.val && q.mask === p.mask)) prods.push(p)
      }),
    )
    return { per, prods }
  }, [v.fn]) // eslint-disable-line react-hooks/exhaustive-deps
  const cell = { padding: '2px 9px', textAlign: 'center' } as const
  const view = (
    <div
      className="view"
      style={{
        padding: 14,
        overflow: 'auto',
        fontFamily: 'ui-monospace,Consolas,monospace',
        fontSize: 13,
        color: '#c6d3ee',
      }}
    >
      <table style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ color: '#ffb347' }}>
            <th style={cell}>P</th>
            <th style={{ ...cell, textAlign: 'left' }}>product term</th>
            {fn.names.split('').map((c) => (
              <th key={c} style={cell}>
                {c}
              </th>
            ))}
            <th style={{ width: 14 }} />
            {fn.outs.map((o) => (
              <th key={o} style={cell}>
                {o}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {r.prods.map((p, i) => (
            <tr key={i}>
              <td style={cell}>P{i + 1}</td>
              <td style={{ ...cell, textAlign: 'left', color: '#3ddc84' }}>{impTerm(p, fn.n, fn.names)}</td>
              {Array.from({ length: fn.n }, (_, k) => {
                const b = fn.n - 1 - k
                return (
                  <td key={k} style={cell}>
                    {(p.mask >> b) & 1 ? '–' : (p.val >> b) & 1 ? '1' : '0'}
                  </td>
                )
              })}
              <td />
              {fn.outs.map((_, o) => (
                <td key={o} style={cell}>
                  {r.per[o].some((q) => q.val === p.val && q.mask === p.mask) ? '●' : '·'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 12, color: '#9db0d4' }}>
        AND plane: 1 = true input, 0 = complemented, – = not connected. OR plane: ● = fuse intact (product
        term feeds that output).
      </div>
      <div style={{ marginTop: 8 }}>
        {fn.outs.map((o, k) => (
          <div key={o}>
            {o} = {r.per[k].map((p) => impTerm(p, fn.n, fn.names)).join(' + ') || '0'}
          </div>
        ))}
      </div>
    </div>
  )
  const fuses = r.prods.length * (2 * fn.n) + r.prods.length * fn.outs.length
  return (
    <LabShell
      title="Programmable logic array (PLA): AND plane + OR plane"
      sub="shared product terms"
      view={view}
      readout={`${fn.n}\\ \\text{inputs},\\ ${r.prods.length}\\ \\text{product terms},\\ ${fn.outs.length}\\ \\text{outputs}\\quad \\text{fuse sites}=${r.prods.length}(2\\cdot${fn.n}+${fn.outs.length})=${fuses}`}
      controls={
        <>
          <Choice
            label="Logic function"
            value={v.fn}
            options={[
              ['fa', 'full adder (S, Cout)'],
              ['ex3', 'BCD → excess-3'],
              ['g2b', 'Gray → binary'],
            ]}
            onChange={(x) => set('fn', x)}
          />
          <Note>
            A PLA programs both planes, so product terms can be shared between outputs (P rows used by several
            columns). A PAL has a programmable AND plane but a fixed OR plane (each output gets a fixed number
            of products), a ROM is the reverse (fixed AND plane = full decoder, programmable OR plane). Each
            function is minimised first; the number of product terms, not the number of minterms, sets the PLA
            size.
          </Note>
        </>
      }
    />
  )
}
