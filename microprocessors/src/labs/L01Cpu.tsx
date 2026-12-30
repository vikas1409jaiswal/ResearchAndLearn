import { useEffect, useState } from 'react'
import { Btn, Choice, Note } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

type Reg = 'A' | 'B' | 'C'
type Ins =
  | { op: 'MVI'; r: Reg; n: number }
  | { op: 'ADD' | 'SUB'; r: Reg }
  | { op: 'DCR' | 'INR'; r: Reg }
  | { op: 'JNZ'; to: number }
  | { op: 'STA'; addr: number }
  | { op: 'HLT' }
const PROGS: Record<string, { name: string; code: Ins[]; note: string }> = {
  add: {
    name: 'Add two numbers',
    note: '25 + 17 → store at 0x80',
    code: [
      { op: 'MVI', r: 'A', n: 25 },
      { op: 'MVI', r: 'B', n: 17 },
      { op: 'ADD', r: 'B' },
      { op: 'STA', addr: 0x80 },
      { op: 'HLT' },
    ],
  },
  sum: {
    name: 'Sum 1 + 2 + … + 5 (loop)',
    note: 'A accumulates B while B counts down',
    code: [
      { op: 'MVI', r: 'A', n: 0 },
      { op: 'MVI', r: 'B', n: 5 },
      { op: 'ADD', r: 'B' },
      { op: 'DCR', r: 'B' },
      { op: 'JNZ', to: 2 },
      { op: 'STA', addr: 0x80 },
      { op: 'HLT' },
    ],
  },
  mul: {
    name: 'Multiply 6 × 4 by repeated addition',
    note: 'no multiply instruction: add C, B times',
    code: [
      { op: 'MVI', r: 'A', n: 0 },
      { op: 'MVI', r: 'B', n: 4 },
      { op: 'MVI', r: 'C', n: 6 },
      { op: 'ADD', r: 'C' },
      { op: 'DCR', r: 'B' },
      { op: 'JNZ', to: 3 },
      { op: 'STA', addr: 0x80 },
      { op: 'HLT' },
    ],
  },
  ovf: {
    name: 'Carry flag demo (200 + 100)',
    note: '8-bit overflow sets CY',
    code: [
      { op: 'MVI', r: 'A', n: 200 },
      { op: 'MVI', r: 'B', n: 100 },
      { op: 'ADD', r: 'B' },
      { op: 'STA', addr: 0x80 },
      { op: 'HLT' },
    ],
  },
}
const show = (i: Ins) =>
  i.op === 'MVI'
    ? `MVI ${i.r}, ${i.n}`
    : i.op === 'JNZ'
      ? `JNZ ${i.to}`
      : i.op === 'STA'
        ? `STA 0x${i.addr.toString(16).toUpperCase()}`
        : i.op === 'HLT'
          ? 'HLT'
          : `${i.op} ${i.r}`
interface S {
  pc: number
  A: number
  B: number
  C: number
  Z: boolean
  CY: boolean
  mem: number[]
  halted: boolean
  steps: number
}
const init = (): S => ({
  pc: 0,
  A: 0,
  B: 0,
  C: 0,
  Z: false,
  CY: false,
  mem: new Array(16).fill(0),
  halted: false,
  steps: 0,
})
function step(s: S, code: Ins[]): S {
  if (s.halted || s.pc >= code.length) return { ...s, halted: true }
  const i = code[s.pc],
    n = { ...s, mem: [...s.mem], pc: s.pc + 1, steps: s.steps + 1 }
  const flags = (v: number, carry = false) => {
    n.Z = (v & 0xff) === 0
    n.CY = carry
  }
  switch (i.op) {
    case 'MVI':
      n[i.r] = i.n
      break
    case 'ADD': {
      const v = n.A + n[i.r]
      n.A = v & 0xff
      flags(v, v > 255)
      break
    }
    case 'SUB': {
      const v = n.A - n[i.r]
      n.A = v & 0xff
      flags(v, v < 0)
      break
    }
    case 'DCR': {
      const v = (n[i.r] - 1) & 0xff
      n[i.r] = v
      n.Z = v === 0
      break
    }
    case 'INR': {
      const v = (n[i.r] + 1) & 0xff
      n[i.r] = v
      n.Z = v === 0
      break
    }
    case 'JNZ':
      if (!n.Z) n.pc = i.to
      break
    case 'STA':
      n.mem[i.addr - 0x80] = n.A
      break
    case 'HLT':
      n.halted = true
      break
  }
  return n
}
export default function L01Cpu() {
  const [prog, setProg] = useState('sum'),
    [s, setS] = useState(init()),
    [run, setRun] = useState(false)
  const code = PROGS[prog].code
  useEffect(() => {
    if (!run) return
    const id = setInterval(() => setS((p) => step(p, code)), 450)
    return () => clearInterval(id)
  }, [run, code])
  useEffect(() => {
    if (s.halted && run) setRun(false)
  }, [s.halted, run])
  const draw = (g: CanvasRenderingContext2D) => {
    text(g, 'PROGRAM (instruction memory)', 20, 28, C.axis, 12)
    code.forEach((ins, i) => {
      const y = 40 + i * 28,
        cur = i === s.pc && !s.halted
      g.fillStyle = cur ? C.orange + '44' : '#1b2640'
      g.fillRect(20, y, 200, 24)
      if (cur) {
        g.strokeStyle = C.orange
        g.strokeRect(20, y, 200, 24)
      }
      text(g, `${i}`, 30, y + 16, C.axis, 12)
      text(g, show(ins), 60, y + 16, cur ? '#fff' : C.text, 13)
      if (cur) text(g, '◀ PC', 190, y + 16, C.orange, 11, 'right')
    })
    const rx = 260
    text(g, 'REGISTERS', rx, 28, C.axis, 12)
    ;(
      [
        ['A', s.A],
        ['B', s.B],
        ['C', s.C],
      ] as const
    ).forEach(([n, v], i) => {
      const y = 40 + i * 52
      g.fillStyle = '#1b2640'
      g.fillRect(rx, y, 150, 44)
      text(g, n, rx + 12, y + 28, C.cyan, 16)
      text(g, `${v}`, rx + 140, y + 20, '#fff', 15, 'right')
      text(
        g,
        v.toString(2).padStart(8, '0') + '  0x' + v.toString(16).toUpperCase().padStart(2, '0'),
        rx + 140,
        y + 38,
        C.axis,
        11,
        'right',
      )
    })
    ;(
      [
        ['Z', s.Z],
        ['CY', s.CY],
      ] as const
    ).forEach(([n, v], i) => {
      g.fillStyle = v ? C.green : '#1b2640'
      g.fillRect(rx + i * 78, 204, 70, 30)
      text(g, `${n} = ${v ? 1 : 0}`, rx + i * 78 + 35, 224, v ? '#04210f' : C.text, 13, 'center')
    })
    const mx = 20
    text(g, 'DATA MEMORY (0x80 …)', mx, 322, C.axis, 12)
    s.mem.forEach((v, i) => {
      const x = mx + (i % 8) * 58,
        y = 332 + Math.floor(i / 8) * 40
      g.fillStyle = v ? C.blue + '55' : '#1b2640'
      g.fillRect(x, y, 54, 36)
      text(g, `0x${(0x80 + i).toString(16).toUpperCase()}`, x + 27, y + 12, C.axis, 10, 'center')
      text(g, `${v}`, x + 27, y + 30, '#fff', 14, 'center')
    })
    text(
      g,
      s.halted ? `HALTED after ${s.steps} instructions` : `executed: ${s.steps}`,
      260,
      270,
      s.halted ? C.green : C.text,
      14,
    )
  }
  return (
    <Lab2D
      title="A tiny 8-bit CPU — fetch, decode, execute"
      sub={PROGS[prog].note}
      draw={draw}
      readout={`\\text{PC}=${s.pc}\\quad A=${s.A}\\ (\\text{0x}${s.A.toString(16).toUpperCase()})\\quad B=${s.B}\\quad C=${s.C}\\quad Z=${s.Z ? 1 : 0}\\ CY=${s.CY ? 1 : 0}`}
      controls={
        <>
          <Choice
            label="Program"
            value={prog}
            options={Object.entries(PROGS).map(([k, v]) => [k, v.name] as [string, string])}
            onChange={(v) => {
              setProg(v)
              setS(init())
              setRun(false)
            }}
          />
          <Btn onClick={() => setS((p) => step(p, code))}>Step ▶|</Btn>
          <Btn on={run} onClick={() => setRun(!run)}>
            {run ? '⏸ Pause' : '▶ Run'}
          </Btn>
          <Btn
            onClick={() => {
              setS(init())
              setRun(false)
            }}
          >
            ⟲ Reset
          </Btn>
          <Note>
            Each step the CPU <b>fetches</b> the instruction at PC, increments PC, <b>decodes</b> and{' '}
            <b>executes</b> it. Flags are set by arithmetic: Z when the result is zero, CY when an 8-bit add
            overflows. JNZ turns a straight-line program into a loop — the core of everything a processor
            does.
          </Note>
        </>
      }
    />
  )
}
