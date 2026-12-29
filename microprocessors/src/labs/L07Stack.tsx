import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L07Stack() {
  const [v, set] = useVals({ hi: 128, calls: 2, push: 2 })
  const hx = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
  const sp0 = v.hi * 256,
    items: [string, number][] = []
  for (let i = 0; i < v.calls; i++) items.push(['CALL #' + (i + 1) + ' return', 2])
  for (let i = 0; i < v.push; i++) items.push(['PUSH rp #' + (i + 1), 2])
  const used = 2 * items.length,
    sp = sp0 - used
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const rows = Math.min(14, 2 * items.length + 2),
      ch = Math.min(26, (H - 40) / (rows + 1)),
      x0 = 150,
      wd = 220
    text(g, 'memory (addresses fall as the stack grows)', 20, 22, C.text, 12)
    let addr = sp0
    g.fillStyle = '#1a2438'
    g.fillRect(x0, 34, wd, ch - 2)
    text(g, hx(sp0 - 1 + 1, 4) + 'H  initial SP (empty)', x0 - 8, 34 + ch * 0.7, C.axis, 12, 'right')
    let y = 34 + ch
    items.forEach(([lab], k) => {
      for (let b = 1; b >= 0; b--) {
        if (y > H - ch) break
        addr -= 1
        g.fillStyle = k < v.calls ? C.blue : C.green
        g.globalAlpha = 0.75
        g.fillRect(x0, y, wd, ch - 2)
        g.globalAlpha = 1
        text(g, hx(addr, 4) + 'H', x0 - 8, y + ch * 0.7, C.text, 12, 'right')
        text(g, lab + (b === 1 ? ' (high byte)' : ' (low byte)'), x0 + 8, y + ch * 0.7, '#0b1020', 12)
        y += ch
      }
    })
    if (y <= H - ch) {
      text(g, '◄ SP = ' + hx(sp, 4) + 'H', x0 + wd + 12, y - ch * 0.3, C.orange, 14)
    }
  }
  return (
    <Lab2D
      title="The stack: CALL, RET, PUSH and POP"
      sub="the stack grows downward; CALL stores the 16-bit return address"
      draw={draw}
      readout={`SP_0=\\text{${hx(sp0, 4)}H}\\quad \\text{bytes used}=2(n_{CALL}+n_{PUSH})=${used}\\quad SP=\\text{${hx(sp, 4)}H}\\quad \\text{RET / POP: SP}\\leftarrow SP+2`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="hi"
            label={'SP_{hi}'}
            name="initial SP high byte"
            def="Upper half of the address first loaded into the stack pointer. The lower half is 00H."
            min={32}
            max={255}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="calls"
            label={'n_{CALL}'}
            name="nested CALLs"
            def="Subroutine calls that have not returned yet. Each one stores a 2-byte return address."
            min={0}
            max={6}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="push"
            label={'n_{PUSH}'}
            name="PUSH instructions"
            def="PUSH instructions without a matching POP. Each one stores a register pair, 2 bytes."
            min={0}
            max={6}
            step={1}
            unit=""
          />
          <Note>
            {
              'The 8085 stack is a region of RAM addressed by the 16-bit stack pointer SP. It is loaded by the program (LXI SP,xxxx) and grows toward lower addresses: PUSH rp (and CALL, which saves the program counter) first stores the high byte at SP−1 and the low byte at SP−2, then decrements SP by 2; POP rp and RET do the reverse. Because the stack is last-in first-out, calls nest correctly and each RET returns to its caller, but the programmer must keep PUSH and POP balanced. The stack also holds the return address for interrupts (RST). Too deep a stack will overwrite program or data memory: try it by moving the initial SP near other regions.'
            }
          </Note>
        </>
      }
    />
  )
}
