import { useState } from 'react'
import { LabShell } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { Btn, Choice, Note } from '@shared/components/Controls'

type Mode = 'hold' | 'right' | 'left' | 'load'
const N = 8,
  mask = (1 << N) - 1
export default function L24ShiftReg() {
  const [q, setQ] = useState(0b10110010),
    [mode, setMode] = useState<Mode>('right'),
    [sin, setSin] = useState(1),
    [par, setPar] = useState(0b01011010)
  const [hist, setHist] = useState<{ q: number; mode: Mode }[]>([])
  const step = () => {
    const next =
      mode === 'hold'
        ? q
        : mode === 'load'
          ? par
          : mode === 'right'
            ? (q >> 1) | (sin << (N - 1))
            : ((q << 1) & mask) | sin
    setHist((h) => [{ q, mode }, ...h].slice(0, 8))
    setQ(next)
  }
  const bits = (x: number) => Array.from({ length: N }, (_, i) => (x >> (N - 1 - i)) & 1)
  const box = (b: number, k: number, onClick?: () => void) => (
    <button
      key={k}
      onClick={onClick}
      style={{
        width: 38,
        height: 44,
        borderRadius: 6,
        border: '2px solid #2b3750',
        background: b ? '#1e3a2a' : '#141c2b',
        color: b ? '#3ddc84' : '#9db0d4',
        fontSize: 18,
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {b}
    </button>
  )
  const view = (
    <div className="view" style={{ padding: 16, color: '#c6d3ee', overflow: 'auto' }}>
      <div style={{ marginBottom: 6, fontSize: 12, color: '#9db0d4' }}>
        parallel inputs I7…I0 (click to toggle) — used when mode = load
      </div>
      <div style={{ display: 'flex', gap: 4 }}>
        {bits(par).map((b, i) => box(b, i, () => setPar(par ^ (1 << (N - 1 - i)))))}
      </div>
      <div style={{ margin: '12px 0 6px', fontSize: 12, color: '#9db0d4' }}>
        register Q7…Q0 · serial-in = {sin} · mode = {mode}
      </div>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        {mode === 'left' && <span style={{ color: '#ffb347' }}>{sin} ←</span>}
        {bits(q).map((b, i) => box(b, i))}
        {mode === 'right' && <span style={{ color: '#ffb347' }}>← {sin}</span>}
      </div>
      <div style={{ marginTop: 14, fontSize: 12, color: '#9db0d4' }}>history (before each clock pulse)</div>
      <div style={{ fontFamily: 'ui-monospace,Consolas,monospace', fontSize: 13 }}>
        {hist.map((h, i) => (
          <div key={i} style={{ opacity: 1 - i * 0.09 }}>
            {h.q.toString(2).padStart(N, '0')} <span style={{ color: '#64748b' }}>({h.mode})</span>
          </div>
        ))}
      </div>
    </div>
  )
  return (
    <LabShell
      title="Universal shift register: hold, shift left/right, parallel load"
      sub="mode select S₁S₀ chooses what each flip-flop's D input sees"
      view={view}
      readout={`Q=${q.toString(2).padStart(N, '0')}_2=${q}_{10}\\quad \\text{shift right: }Q\\gg1\\ (\\div2)\\quad \\text{shift left: }Q\\ll1\\ (\\times2)`}
      controls={
        <>
          <Choice
            label="Register operation"
            value={mode}
            options={[
              ['hold', 'hold (00)'],
              ['right', 'shift right (01)'],
              ['left', 'shift left (10)'],
              ['load', 'parallel load (11)'],
            ]}
            onChange={setMode}
          />
          <Btn onClick={() => setSin(1 - sin)}>serial input: {sin}</Btn>
          <Btn onClick={step}>Clock pulse ▶</Btn>
          <Btn
            onClick={() => {
              setQ(0)
              setHist([])
            }}
          >
            Clear
          </Btn>
          <Note>
            Each stage has a 4-to-1 multiplexer in front of its D flip-flop selecting hold, the left
            neighbour, the right neighbour or the parallel input. Shifting right divides an unsigned number by
            2 (the serial input fills the MSB); shifting left multiplies by 2. Rotating, serial-to-parallel
            conversion and the multiplier datapath of <LessonLink id="26" /> all use this register.
          </Note>
        </>
      }
    />
  )
}
