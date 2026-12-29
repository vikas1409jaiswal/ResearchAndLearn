import { useMemo, useState } from 'react'
import { Btn, Note } from '@shared/components/Controls'
import { LabShell } from '@shared/components/Lab'

type Env = Record<string, number>
type Fn = (e: Env) => number
/** Tiny Boolean-expression parser: letters A-D, 0/1, ! ~ ' NOT, * & . or juxtaposition AND, ^ XOR, + | OR. */
function parse(src: string): { fn: Fn; vars: string[] } {
  const t = src.replace(/\s+/g, '').toUpperCase()
  let p = 0
  const vars = new Set<string>()
  const peek = () => t[p]
  const atom = (): Fn => {
    const c = t[p]
    if (c === '(') {
      p++
      const f = or()
      if (t[p] !== ')') throw new Error('missing )')
      p++
      return post(f)
    }
    if (c === '0' || c === '1') {
      p++
      const v = +c
      return post(() => v)
    }
    if (c && c >= 'A' && c <= 'D') {
      p++
      vars.add(c)
      return post((e) => e[c])
    }
    throw new Error(c ? `unexpected "${c}"` : 'expression ended early')
  }
  const post = (f: Fn): Fn => {
    while (t[p] === "'") {
      p++
      const g = f
      f = (e) => 1 - g(e)
    }
    return f
  }
  const not = (): Fn => {
    if (t[p] === '!' || t[p] === '~') {
      p++
      const f = not()
      return (e) => 1 - f(e)
    }
    return atom()
  }
  const and = (): Fn => {
    let f = not()
    while (peek() === '*' || peek() === '&' || peek() === '.' || (peek() && /[A-D01(!~]/.test(peek()))) {
      if (/[*&.]/.test(peek())) p++
      const a = f,
        b = not()
      f = (e) => a(e) & b(e)
    }
    return f
  }
  const xor = (): Fn => {
    let f = and()
    while (peek() === '^') {
      p++
      const a = f,
        b = and()
      f = (e) => a(e) ^ b(e)
    }
    return f
  }
  const or = (): Fn => {
    let f = xor()
    while (peek() === '+' || peek() === '|') {
      p++
      const a = f,
        b = xor()
      f = (e) => a(e) | b(e)
    }
    return f
  }
  const fn = or()
  if (p < t.length) throw new Error(`unexpected "${t[p]}"`)
  return { fn, vars: [...vars] }
}
const PRESETS: [string, string, string][] = [
  ['De Morgan (AND)', "(A*B)'", "A'+B'"],
  ['De Morgan (OR)', '!(A+B)', "A'B'"],
  ['Absorption', 'A+A*B', 'A'],
  ['Distributive (dual)', 'A+B*C', '(A+B)*(A+C)'],
  ['Consensus', "AB+A'C+BC", "AB+A'C"],
  ['XOR as SOP', 'A^B', "AB'+A'B"],
  ['NOT equal', 'A+B', 'A^B'],
]
export default function L04Boolean() {
  const [s1, setS1] = useState("(A*B)'"),
    [s2, setS2] = useState("A'+B'")
  const res = useMemo(() => {
    try {
      const a = parse(s1),
        b = parse(s2),
        vars = [...new Set([...a.vars, ...b.vars])].sort()
      const rows = Array.from({ length: 2 ** vars.length }, (_, k) => {
        const e: Env = {}
        vars.forEach((v, i) => (e[v] = (k >> (vars.length - 1 - i)) & 1))
        return { e, x: a.fn(e), y: b.fn(e) }
      })
      return { vars, rows, err: '' }
    } catch (x) {
      return {
        vars: [] as string[],
        rows: [] as { e: Env; x: number; y: number }[],
        err: (x as Error).message,
      }
    }
  }, [s1, s2])
  const bad = res.rows.filter((r) => r.x !== r.y).length
  const inp = {
    background: '#141c2b',
    color: '#e6edf9',
    border: '1px solid #2b3750',
    borderRadius: 6,
    padding: '6px 8px',
    width: '100%',
    fontSize: 15,
    fontFamily: 'monospace',
  } as const
  const view = (
    <div className="view" style={{ padding: 16, overflow: 'auto' }}>
      {res.err ? (
        <div style={{ color: '#ff5560' }}>⚠ {res.err}</div>
      ) : (
        <table style={{ borderCollapse: 'collapse', color: '#c6d3ee', fontSize: 14, margin: '0 auto' }}>
          <thead>
            <tr>
              {res.vars.map((v) => (
                <th key={v} style={{ padding: '4px 14px', borderBottom: '1px solid #2b3750' }}>
                  {v}
                </th>
              ))}
              <th style={{ padding: '4px 14px', borderBottom: '1px solid #2b3750', color: '#5b8cff' }}>F₁</th>
              <th style={{ padding: '4px 14px', borderBottom: '1px solid #2b3750', color: '#ffb347' }}>F₂</th>
              <th style={{ borderBottom: '1px solid #2b3750' }}></th>
            </tr>
          </thead>
          <tbody>
            {res.rows.map((r, i) => (
              <tr
                key={i}
                style={{ background: r.x !== r.y ? 'rgba(255,85,96,.18)' : undefined, textAlign: 'center' }}
              >
                {res.vars.map((v) => (
                  <td key={v} style={{ padding: '3px 14px' }}>
                    {r.e[v]}
                  </td>
                ))}
                <td style={{ color: r.x ? '#3ddc84' : '#64748b' }}>{r.x}</td>
                <td style={{ color: r.y ? '#3ddc84' : '#64748b' }}>{r.y}</td>
                <td style={{ color: '#ff5560', padding: '0 10px' }}>{r.x !== r.y ? '≠' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
  return (
    <LabShell
      title="Boolean equivalence checker"
      sub="type two expressions; the truth tables decide (proof by perfect induction)"
      view={view}
      readout={
        res.err
          ? ''
          : bad === 0
            ? `F_1\\equiv F_2\\ \\text{on all }2^{${res.vars.length}}\\text{ rows}`
            : `F_1\\ne F_2\\ \\text{on }${bad}\\text{ of }${res.rows.length}\\text{ rows}`
      }
      controls={
        <>
          <label style={{ fontSize: 12, color: '#9db0d4' }}>F₁</label>
          <input style={inp} value={s1} onChange={(e) => setS1(e.target.value)} spellCheck={false} />
          <label style={{ fontSize: 12, color: '#9db0d4' }}>F₂</label>
          <input style={inp} value={s2} onChange={(e) => setS2(e.target.value)} spellCheck={false} />
          {PRESETS.map(([n, a, b]) => (
            <Btn
              key={n}
              on={s1 === a && s2 === b}
              onClick={() => {
                setS1(a)
                setS2(b)
              }}
            >
              {n}
            </Btn>
          ))}
          <Note>
            Syntax: variables A–D, constants 0/1; NOT as <code>'</code> after a term or <code>!</code> before;
            AND as <code>*</code>, <code>&amp;</code> or simply writing terms side by side (AB); XOR{' '}
            <code>^</code>; OR <code>+</code> or <code>|</code>. Precedence NOT &gt; AND &gt; XOR &gt; OR. If
            the tables agree on every row the two expressions are the same function — this is the same
            "perfect induction" used to prove the theorems on the page.
          </Note>
        </>
      }
    />
  )
}
