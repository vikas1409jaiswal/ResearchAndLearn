import { useMemo, useState } from 'react'
import { LabShell } from '@shared/components/Lab'
import { Btn, Note } from '@shared/components/Controls'
import { impStr, impTerm, qm } from '../lib/qm'

const mono = { fontFamily: 'ui-monospace,Consolas,monospace', fontSize: 12, color: '#c6d3ee' } as const
export default function L18Quine() {
  const [f, setF] = useState<number[]>([1, 1, 1, 0, 0, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 1]) // 0,1,2(X)
  const ones = f.map((v, i) => (v === 1 ? i : -1)).filter((i) => i >= 0),
    dcs = f.map((v, i) => (v === 2 ? i : -1)).filter((i) => i >= 0)
  const r = useMemo(() => qm(4, ones, dcs), [f]) // eslint-disable-line react-hooks/exhaustive-deps
  const cyc = (m: number) => setF((x) => x.map((v, i) => (i === m ? (v + 1) % 3 : v)))
  const sym = ['0', '1', 'X']
  const view = (
    <div className="view" style={{ padding: 12, overflow: 'auto', ...mono }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 52px)', gap: 4, marginBottom: 12 }}>
        {f.map((v, m) => (
          <button
            key={m}
            onClick={() => cyc(m)}
            title="click: 0 → 1 → don't-care"
            style={{
              height: 40,
              borderRadius: 6,
              border: '1px solid #2b3750',
              background: v === 1 ? '#1e3a2a' : v === 2 ? '#3a331e' : '#141c2b',
              color: '#c6d3ee',
              cursor: 'pointer',
            }}
          >
            <small style={{ color: '#64748b' }}>m{m}</small> {sym[v]}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {r.columns.map((col, ci) => (
          <div key={ci}>
            <div style={{ color: '#ffb347', marginBottom: 4 }}>column {ci + 1}</div>
            {col.map((p, i) => {
              const isPrime = r.primes.includes(p)
              return (
                <div key={i} style={{ color: isPrime ? '#3ddc84' : '#c6d3ee' }}>
                  {impStr(p, 4)} <span style={{ color: '#64748b' }}>({p.m.join(',')})</span>
                  {isPrime ? ' ✓' : ''}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14 }}>
        <div style={{ color: '#ffb347', marginBottom: 4 }}>
          prime-implicant chart (only true minterms; ● essential column)
        </div>
        <table style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', paddingRight: 8 }}>PI</th>
              {ones.map((m) => (
                <th key={m} style={{ padding: '0 5px' }}>
                  {m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.primes.map((p, i) => (
              <tr key={i} style={{ background: r.cover.includes(p) ? 'rgba(61,220,132,.12)' : undefined }}>
                <td style={{ paddingRight: 8 }}>
                  {impStr(p, 4)} = {impTerm(p, 4)}
                </td>
                {ones.map((m) => (
                  <td key={m} style={{ textAlign: 'center' }}>
                    {p.m.includes(m)
                      ? r.essential.includes(p) && r.primes.filter((q) => q.m.includes(m)).length === 1
                        ? '●'
                        : '×'
                      : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
  return (
    <LabShell
      title="Quine–McCluskey tabular minimisation"
      sub="group by number of ones → combine → prime-implicant chart"
      view={view}
      readout={`f=\\sum m(${ones.join(',')})+d(${dcs.join(',')})=${r.cover.map((p) => impTerm(p, 4).replace(/([A-D])'/g, '\\overline{$1}')).join('+') || '0'}`}
      controls={
        <>
          <Btn onClick={() => setF([1, 1, 1, 0, 0, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 1])}>Example</Btn>
          <Btn onClick={() => setF(Array(16).fill(0))}>Clear</Btn>
          <Btn
            onClick={() =>
              setF(
                Array(16)
                  .fill(0)
                  .map(() => [0, 1, 1, 2][Math.floor(Math.random() * 4)]),
              )
            }
          >
            Random
          </Btn>
          <Note>
            Click a cell to cycle 0 → 1 → X (don't care). Terms differing in exactly one bit combine into a
            term with a dash; terms that cannot combine further (✓) are prime implicants. Essential primes
            cover a minterm nobody else does; the rest are chosen greedily. Don't-cares help the merging but
            need not be covered.
          </Note>
        </>
      }
    />
  )
}
