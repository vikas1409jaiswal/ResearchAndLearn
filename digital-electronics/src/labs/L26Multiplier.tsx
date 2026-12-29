import { LabShell } from '@shared/components/Lab'
import { Note, Slider } from '@shared/components/Controls'
import { useVals } from '@shared/vals'

const N = 4,
  b = (x: number, n = N) => x.toString(2).padStart(n, '0')
export default function L26Multiplier() {
  const [v, set] = useVals({ M: 11, Q0: 13, step: 8 })
  let A = 0,
    C = 0,
    Q = v.Q0
  const rows: { label: string; C: number; A: number; Q: number; note: string }[] = [
    { label: 'init', C: 0, A: 0, Q, note: `M = ${b(v.M)}` },
  ]
  for (let i = 0; i < N; i++) {
    if (Q & 1) {
      const s = A + v.M
      C = s > 15 ? 1 : 0
      A = s & 15
      rows.push({ label: `${i + 1}a add`, C, A, Q, note: 'Q₀ = 1: A ← A + M' })
    } else rows.push({ label: `${i + 1}a skip`, C, A, Q, note: 'Q₀ = 0: no add' })
    const lsbA = A & 1
    Q = (Q >> 1) | (lsbA << (N - 1))
    A = (A >> 1) | (C << (N - 1))
    C = 0
    rows.push({ label: `${i + 1}b shift`, C, A, Q, note: 'shift C A Q right' })
  }
  const prod = (A << N) | Q,
    shown = Math.min(v.step, rows.length - 1)
  const mono = { fontFamily: 'ui-monospace,Consolas,monospace', fontSize: 13 }
  const view = (
    <div className="view" style={{ padding: 14, overflow: 'auto', color: '#c6d3ee', ...mono }}>
      <table style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ color: '#ffb347' }}>
            <th style={{ padding: '2px 10px', textAlign: 'left' }}>step</th>
            <th>C</th>
            <th style={{ padding: '2px 10px' }}>A</th>
            <th style={{ padding: '2px 10px' }}>Q</th>
            <th style={{ textAlign: 'left', padding: '2px 10px' }}>action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              style={{
                background: i === shown ? 'rgba(91,140,255,.25)' : undefined,
                opacity: i <= shown ? 1 : 0.35,
              }}
            >
              <td style={{ padding: '2px 10px' }}>{r.label}</td>
              <td style={{ textAlign: 'center' }}>{r.C}</td>
              <td style={{ padding: '2px 10px' }}>{b(r.A)}</td>
              <td style={{ padding: '2px 10px' }}>{b(r.Q)}</td>
              <td style={{ padding: '2px 10px', color: '#9db0d4' }}>{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 14, color: '#3ddc84' }}>
        final product A·Q = {b(A)}
        {b(Q)} = {prod} {prod === v.M * v.Q0 ? `= ${v.M} × ${v.Q0} ✓` : ''}
      </div>
      <div style={{ marginTop: 6, color: '#9db0d4' }}>
        control FSM: IDLE → (ADD ↔ SHIFT) × {N} → DONE; counter P = {N} decremented every shift.
      </div>
    </div>
  )
  return (
    <LabShell
      title="Register-transfer design: shift-and-add multiplier"
      sub="datapath registers A, Q, M, carry C + control state machine"
      view={view}
      readout={`${v.M}\\times${v.Q0}=${v.M * v.Q0}=${b(prod, 8)}_2\\quad \\text{cycles}=${N}\\times(\\text{add}+\\text{shift})\\le${2 * N}`}
      controls={
        <>
          <Slider
            label="M"
            name="multiplicand"
            def="4-bit multiplicand held in register M."
            value={v.M}
            min={0}
            max={15}
            unit=""
            onChange={(x) => set('M', x)}
          />
          <Slider
            label="Q"
            name="multiplier"
            def="4-bit multiplier loaded in register Q; its bit Q₀ decides whether to add."
            value={v.Q0}
            min={0}
            max={15}
            unit=""
            onChange={(x) => set('Q0', x)}
          />
          <Slider
            label="step"
            name="clock step"
            def="How many clock cycles to highlight (rows beyond are dimmed)."
            value={v.step}
            min={0}
            max={2 * N}
            unit=""
            onChange={(x) => set('step', x)}
          />
          <Note>
            Register-transfer design splits a system into a datapath (registers + adder + shifter) and a
            control unit (an FSM that issues micro-operations such as A ← A + M and shift CAQ). Product bits
            emerge from the right end of Q as the multiplier bits are consumed.
          </Note>
        </>
      }
    />
  )
}
