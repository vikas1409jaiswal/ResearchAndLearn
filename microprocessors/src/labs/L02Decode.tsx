import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

type Style = 'full' | 'partial'
const hex = (n: number, d = 4) => n.toString(16).toUpperCase().padStart(d, '0')
function select(a: number, style: Style) {
  const top3 = a >> 13,
    a15 = a >> 15
  if (style === 'full')
    return top3 === 0 ? 'ROM' : top3 === 1 ? 'RAM1' : top3 === 2 ? 'RAM2' : top3 === 3 ? 'I/O' : 'none'
  return a15 === 0 ? 'ROM' : 'RAM1'
}
const COL: Record<string, string> = {
  ROM: C.green,
  RAM1: C.blue,
  RAM2: C.cyan,
  'I/O': C.orange,
  none: '#3a4a6b',
}
export default function L02Decode() {
  const [addr, setAddr] = useState(0x2400),
    [style, setStyle] = useState<Style>('full')
  const sel = select(addr, style)
  const offset = sel === 'none' ? 0 : addr & 0x1fff
  const mirrors = style === 'partial' ? 4 : 1
  const draw = (g: CanvasRenderingContext2D, w: number) => {
    const bw = Math.min(40, (w - 80) / 16)
    text(g, 'address bus A15 … A0', 40, 30, C.axis, 12)
    for (let b = 15; b >= 0; b--) {
      const x = 40 + (15 - b) * bw,
        bit = (addr >> b) & 1
      const role =
        style === 'full' ? (b >= 13 ? 'dec' : 'chip') : b === 15 ? 'dec' : b >= 13 ? 'unused' : 'chip'
      g.fillStyle = role === 'dec' ? C.orange + 'aa' : role === 'unused' ? '#2a3250' : C.blue + '66'
      g.fillRect(x, 40, bw - 3, 36)
      text(g, `${bit}`, x + (bw - 3) / 2, 66, '#fff', 17, 'center')
      text(g, `A${b}`, x + (bw - 3) / 2, 90, C.axis, 10, 'center')
    }
    text(
      g,
      'orange = decoder inputs (chip select)   blue = chip address lines   grey = ignored',
      40,
      112,
      C.axis,
      11,
    )
    // memory map bar
    const mx = 40,
      my = 150,
      mw = w - 80,
      mh = 44
    for (let blk = 0; blk < 8; blk++) {
      const a = blk << 13,
        nm = select(a, style)
      g.fillStyle = COL[nm] + '88'
      g.fillRect(mx + (blk * mw) / 8, my, mw / 8 - 2, mh)
      text(g, nm, mx + (blk * mw) / 8 + mw / 16, my + 26, '#fff', 12, 'center')
      text(g, hex(a), mx + (blk * mw) / 8, my + mh + 16, C.axis, 10)
    }
    const px = mx + (addr / 65536) * mw
    g.strokeStyle = '#fff'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(px, my - 12)
    g.lineTo(px, my + mh + 4)
    g.stroke()
    text(g, hex(addr), px, my - 18, '#fff', 12, 'center')
    text(g, `Selected chip: ${sel}`, 40, 270, COL[sel], 17)
    text(
      g,
      sel === 'none'
        ? 'no chip responds (floating bus)'
        : `offset inside chip = 0x${hex(offset)}   ·   this chip appears ${mirrors}× in the map (mirrors)`,
      40,
      296,
      C.text,
      13,
    )
  }
  return (
    <Lab2D
      title="Address decoding and the memory map"
      sub="a 3-to-8 decoder on A15–A13 chooses between four 8 KB devices"
      draw={draw}
      readout={`\\text{address 0x${hex(addr)}}\\ \\Rightarrow\\ \\text{${sel}}\\quad \\text{offset 0x${hex(offset)}}\\quad 8\\text{K}=2^{13}\\Rightarrow 13\\text{ address lines}`}
      controls={
        <>
          <Choice
            label="Decoding style"
            value={style}
            options={[
              ['full', 'Full decoding (A15–A13)'],
              ['partial', 'Partial decoding (A15 only)'],
            ]}
            onChange={setStyle}
          />
          <Slider
            label="addr"
            value={addr}
            min={0}
            max={65535}
            step={16}
            unit=""
            name="address on the bus"
            def="The 16-bit address the CPU places on the address bus (decimal here; hex shown in the picture)."
            onChange={setAddr}
          />
          <Note>
            An 8 KB chip needs 13 address lines (A12–A0); the upper lines choose which chip responds. With{' '}
            <b>full decoding</b> every address maps to exactly one place. <b>Partial decoding</b> uses fewer
            lines, which is cheaper but wastes space: ignored address lines make the same chip appear at
            several addresses (foldback/mirroring).
          </Note>
        </>
      }
    />
  )
}
