import { useMemo } from 'react'
import { LabShell } from '@shared/components/Lab'
import { Choice, Note } from '@shared/components/Controls'
import { qm, sop } from '../lib/qm'
import { useVals } from '@shared/vals'

const SEQ: Record<string, number[]> = {
  gray: [0, 1, 3, 2, 6, 7, 5, 4],
  mod6: [0, 1, 2, 3, 4, 5],
  skip: [0, 2, 3, 5, 7],
  mod5: [1, 2, 3, 4, 5],
}
const NAMES = ['A', 'B', 'C']
const bin3 = (x: number) => x.toString(2).padStart(3, '0')
export default function L22CounterDesign() {
  const [v, set] = useVals({ seq: 'mod6', ff: 'jk' })
  const seq = SEQ[v.seq]
  const rows = useMemo(() => {
    const used = new Set(seq),
      next = new Map(seq.map((s, i) => [s, seq[(i + 1) % seq.length]]))
    const unused = [0, 1, 2, 3, 4, 5, 6, 7].filter((s) => !used.has(s))
    const eq: { name: string; expr: string }[] = []
    const outs: { name: string; ones: number[]; dc: number[] }[] = []
    for (let b = 2; b >= 0; b--) {
      const nm = NAMES[2 - b]
      if (v.ff === 'd')
        outs.push({ name: `D${nm}`, ones: seq.filter((s) => ((next.get(s)! >> b) & 1) === 1), dc: unused })
      else if (v.ff === 't')
        outs.push({
          name: `T${nm}`,
          ones: seq.filter((s) => (((next.get(s)! ^ s) >> b) & 1) === 1),
          dc: unused,
        })
      else {
        outs.push({
          name: `J${nm}`,
          ones: seq.filter((s) => !((s >> b) & 1) && (next.get(s)! >> b) & 1),
          dc: [...unused, ...seq.filter((s) => (s >> b) & 1)],
        })
        outs.push({
          name: `K${nm}`,
          ones: seq.filter((s) => (s >> b) & 1 && !((next.get(s)! >> b) & 1)),
          dc: [...unused, ...seq.filter((s) => !((s >> b) & 1))],
        })
      }
    }
    for (const o of outs) eq.push({ name: o.name, expr: sop(qm(3, o.ones, o.dc).cover, 3, 'ABC') })
    return { next, unused, eq, outs }
  }, [v.seq, v.ff])
  const cell = { padding: '2px 8px', textAlign: 'center' } as const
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
            <th style={cell}>present ABC</th>
            <th style={cell}>next ABC</th>
            {rows.outs.map((o) => (
              <th key={o.name} style={cell}>
                {o.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {seq.map((s) => {
            const n = rows.next.get(s)!
            return (
              <tr key={s}>
                <td style={cell}>{bin3(s)}</td>
                <td style={cell}>{bin3(n)}</td>
                {rows.outs.map((o) => (
                  <td key={o.name} style={cell}>
                    {o.ones.includes(s) ? 1 : o.dc.includes(s) ? 'X' : 0}
                  </td>
                ))}
              </tr>
            )
          })}
          {rows.unused.map((s) => (
            <tr key={'u' + s} style={{ color: '#64748b' }}>
              <td style={cell}>{bin3(s)}</td>
              <td style={cell}>unused</td>
              {rows.outs.map((o) => (
                <td key={o.name} style={cell}>
                  X
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 14, color: '#3ddc84' }}>
        {rows.eq.map((e) => (
          <div key={e.name}>
            {e.name} = {e.expr}
          </div>
        ))}
      </div>
    </div>
  )
  return (
    <LabShell
      title="Design a synchronous counter from excitation tables"
      sub="state table → flip-flop inputs → minimised equations"
      view={view}
      readout={`\\text{sequence: }${seq.map(bin3).join('\\to ')}\\to${bin3(seq[0])}`}
      controls={
        <>
          <Choice
            label="Count sequence"
            value={v.seq}
            options={[
              ['mod6', 'count 0→5'],
              ['mod5', 'count 1→5'],
              ['gray', '3-bit Gray'],
              ['skip', '0,2,3,5,7'],
            ]}
            onChange={(x) => set('seq', x)}
          />
          <Choice
            label="Flip-flop type"
            value={v.ff}
            options={[
              ['jk', 'JK flip-flops'],
              ['t', 'T flip-flops'],
              ['d', 'D flip-flops'],
            ]}
            onChange={(x) => set('ff', x)}
          />
          <Note>
            Excitation tables: D = Q⁺; T = Q ⊕ Q⁺; JK: 0→0 (J=0,K=X), 0→1 (1,X), 1→0 (X,1), 1→1 (X,0). Unused
            states and the X entries become don't-cares in the Quine–McCluskey minimisation, which is why JK
            needs the least logic. Check that an unused state can't lock the counter up (self-starting).
          </Note>
        </>
      }
    />
  )
}
