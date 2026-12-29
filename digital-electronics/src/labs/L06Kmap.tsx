import { Fragment, useMemo, useState } from 'react'
import { Btn, Note } from '@shared/components/Controls'
import { LabShell } from '@shared/components/Lab'

const GRAY = [0, 1, 3, 2] // Gray order for rows/cols
interface Imp {
  mask: number
  val: number
} // mask bit=1 means variable is a don't-care in the term
/** Quine–McCluskey for 4 variables (A=bit3 … D=bit0). */
function minimise(ones: number[]): { terms: Imp[]; prime: Imp[] } {
  if (!ones.length) return { terms: [], prime: [] }
  if (ones.length === 16) return { terms: [{ mask: 15, val: 0 }], prime: [{ mask: 15, val: 0 }] }
  let cur: Imp[] = ones.map((m) => ({ mask: 0, val: m })),
    prime: Imp[] = []
  while (cur.length) {
    const used = new Set<string>(),
      next = new Map<string, Imp>()
    for (let i = 0; i < cur.length; i++)
      for (let j = i + 1; j < cur.length; j++) {
        const a = cur[i],
          b = cur[j]
        if (a.mask !== b.mask) continue
        const d = a.val ^ b.val
        if (d && (d & (d - 1)) === 0) {
          const m = { mask: a.mask | d, val: a.val & ~d }
          next.set(m.mask + ',' + m.val, m)
          used.add(i + '')
          used.add(j + '')
        }
      }
    cur.forEach((c, i) => {
      if (!used.has(i + '') && !prime.some((p) => p.mask === c.mask && p.val === c.val)) prime.push(c)
    })
    cur = [...next.values()]
  }
  const covers = (p: Imp, m: number) => (m & ~p.mask) === p.val
  // essential primes first, then greedy cover
  const left = new Set(ones),
    chosen: Imp[] = []
  for (const m of ones) {
    const c = prime.filter((p) => covers(p, m))
    if (c.length === 1 && !chosen.includes(c[0])) {
      chosen.push(c[0])
    }
  }
  chosen.forEach((p) => ones.forEach((m) => covers(p, m) && left.delete(m)))
  while (left.size) {
    const best = prime
      .map((p) => [p, [...left].filter((m) => covers(p, m)).length] as const)
      .sort((a, b) => b[1] - a[1])[0][0]
    chosen.push(best)
    ;[...left].forEach((m) => covers(best, m) && left.delete(m))
  }
  return { terms: chosen, prime }
}
const term = (p: Imp) => {
  const names = ['A', 'B', 'C', 'D']
  let s = ''
  for (let b = 3; b >= 0; b--) if (!((p.mask >> b) & 1)) s += names[3 - b] + ((p.val >> b) & 1 ? '' : "'")
  return s || '1'
}
const tex = (p: Imp) => {
  const names = ['A', 'B', 'C', 'D']
  let s = ''
  for (let b = 3; b >= 0; b--)
    if (!((p.mask >> b) & 1)) s += (p.val >> b) & 1 ? names[3 - b] : `\\overline{${names[3 - b]}}`
  return s || '1'
}
const COL = ['#5b8cff', '#ffb347', '#3ddc84', '#ff5560', '#b48cff', '#4fd6e8']

export default function L03Kmap() {
  const [f, setF] = useState<number[]>(() =>
    Array(16)
      .fill(0)
      .map((_, i) => ([0, 2, 5, 7, 8, 10, 13, 15].includes(i) ? 1 : 0)),
  )
  const ones = f.map((v, i) => (v ? i : -1)).filter((i) => i >= 0)
  const { terms } = useMemo(() => minimise(ones), [f]) // eslint-disable-line react-hooks/exhaustive-deps
  const covers = (p: Imp, m: number) => (m & ~p.mask) === p.val
  const sop = terms.length ? terms.map(tex).join('+') : '0'
  const flip = (m: number) => setF((x) => x.map((v, i) => (i === m ? 1 - v : v)))
  const view = (
    <div className="view" style={{ display: 'grid', placeItems: 'center', padding: 16 }}>
      <div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '60px repeat(4, 74px)',
            gap: 4,
            color: '#9db0d4',
            fontSize: 13,
            textAlign: 'center',
          }}
        >
          <div>AB \ CD</div>
          {GRAY.map((c) => (
            <div key={c}>{(c >> 1) + '' + (c & 1)}</div>
          ))}
          {GRAY.map((r) => (
            <Fragment key={r}>
              <div key={'l' + r} style={{ alignSelf: 'center' }}>
                {(r >> 1) + '' + (r & 1)}
              </div>
              {GRAY.map((c) => {
                const m = r * 4 + c,
                  groups = terms.map((t, k) => (covers(t, m) ? k : -1)).filter((k) => k >= 0)
                return (
                  <button
                    key={m}
                    onClick={() => flip(m)}
                    title={`minterm m${m}`}
                    style={{
                      height: 66,
                      borderRadius: 8,
                      border: '2px solid ' + (groups.length ? COL[groups[0] % 6] : '#2b3750'),
                      background: f[m] ? '#1e3a2a' : '#141c2b',
                      color: f[m] ? '#3ddc84' : '#64748b',
                      fontSize: 22,
                      cursor: 'pointer',
                      position: 'relative',
                      boxShadow: groups.length > 1 ? `inset 0 0 0 4px ${COL[groups[1] % 6]}55` : undefined,
                    }}
                  >
                    {f[m]}
                    <span style={{ position: 'absolute', left: 6, top: 3, fontSize: 10, color: '#64748b' }}>
                      {m}
                    </span>
                    <span style={{ position: 'absolute', right: 6, bottom: 3, fontSize: 10 }}>
                      {groups.map((k) => (
                        <i key={k} style={{ color: COL[k % 6], fontStyle: 'normal' }}>
                          ●
                        </i>
                      ))}
                    </span>
                  </button>
                )
              })}
            </Fragment>
          ))}
        </div>
        <div style={{ marginTop: 12, color: '#c6d3ee', fontSize: 14 }}>
          {terms.map((t, k) => (
            <span key={k} style={{ color: COL[k % 6], marginRight: 14 }}>
              ● {term(t)}
            </span>
          ))}
          {!terms.length && 'f = 0'}
        </div>
      </div>
    </div>
  )
  return (
    <LabShell
      title="Karnaugh map — click cells to toggle minterms"
      sub="Gray-coded axes: neighbours differ in one variable"
      view={view}
      readout={`f(A,B,C,D)=\\sum m(${ones.join(',') || ''})=${sop}`}
      controls={
        <>
          <Btn onClick={() => setF(Array(16).fill(0))}>Clear</Btn>
          <Btn onClick={() => setF(Array(16).fill(1))}>All ones</Btn>
          <Btn
            onClick={() =>
              setF(
                Array(16)
                  .fill(0)
                  .map((_, i) => (i.toString(2).split('1').length - 1) % 2),
              )
            }
          >
            Parity (XOR)
          </Btn>
          <Btn
            onClick={() =>
              setF(
                Array(16)
                  .fill(0)
                  .map(() => (Math.random() < 0.45 ? 1 : 0)),
              )
            }
          >
            Random
          </Btn>
          <Note>
            Group adjacent 1s in rectangles of 1, 2, 4, 8, 16 (the map wraps around the edges). A bigger group
            removes more variables. The tool runs Quine–McCluskey and colours a minimal cover; a cell in two
            groups shows two dots. The parity pattern has no groupable cells — XOR is the worst case for SOP.
          </Note>
        </>
      }
    />
  )
}
