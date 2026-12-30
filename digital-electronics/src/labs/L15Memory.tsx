import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

type Con = 'square' | 'seg' | 'sine'
const SEG = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f, 0x77, 0x7c, 0x39, 0x5e, 0x79, 0x71]
const word = (c: Con, a: number, N: number) =>
  c === 'square'
    ? (a * a) & 255
    : c === 'seg'
      ? SEG[a % 16]
      : Math.round(127.5 + 127.5 * Math.sin((2 * Math.PI * a) / N))
export function RomLab() {
  const [bits, setBits] = useState(4),
    [addr, setAddr] = useState(5),
    [con, setCon] = useState<Con>('square')
  const N = 2 ** bits,
    a = Math.min(addr, N - 1),
    w = word(con, a, N),
    width = con === 'seg' ? 7 : 8
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const rh = Math.min(22, (H - 90) / N),
      x0 = 120,
      cw = Math.min(30, (W - x0 - 150) / width),
      y0 = 36
    text(g, `${bits}-to-${N} decoder`, 10, 20, C.blue, 12)
    text(g, `array: ${N} words × ${width} bits`, x0, 20, C.axis, 12)
    for (let r = 0; r < N; r++) {
      const y = y0 + r * rh,
        hot = r === a,
        v = word(con, r, N)
      g.strokeStyle = hot ? C.yellow : C.grid
      g.lineWidth = hot ? 3 : 1
      g.beginPath()
      g.moveTo(60, y + rh / 2)
      g.lineTo(x0, y + rh / 2)
      g.stroke()
      text(
        g,
        r.toString(2).padStart(bits, '0'),
        52,
        y + rh / 2 + 4,
        hot ? C.yellow : C.axis,
        Math.min(11, rh - 4),
        'right',
      )
      for (let b = 0; b < width; b++) {
        const on = (v >> (width - 1 - b)) & 1
        g.fillStyle = on ? (hot ? C.green : '#1e5d3a') : '#141c2b'
        g.fillRect(x0 + b * cw + 1, y + 1, cw - 2, rh - 2)
      }
    }
    const ox = x0 + width * cw + 24
    text(g, 'data out', ox, y0 + 10, C.axis, 12)
    for (let b = 0; b < width; b++) {
      const on = (w >> (width - 1 - b)) & 1
      text(g, String(on), ox + b * 14, y0 + 36, on ? C.green : C.axis, 16)
    }
    text(g, `= ${w} (0x${w.toString(16).toUpperCase().padStart(2, '0')})`, ox, y0 + 60, C.yellow, 14)
    text(
      g,
      con === 'square'
        ? `${a}² = ${a * a}`
        : con === 'seg'
          ? `segments gfedcba for digit ${a}`
          : `128 + 127·sin(2π·${a}/${N})`,
      ox,
      y0 + 82,
      C.text,
      12,
    )
  }
  return (
    <Lab2D
      title="ROM as a look-up table: decoder + OR array"
      sub="the address picks one word line; stored bits are the programmed function"
      draw={draw}
      readout={`\\text{capacity}=2^{${bits}}\\times${width}=${N * width}\\text{ bits}\\qquad \\text{each output bit}=\\sum m_i\\ \\text{(OR of the decoded minterms where a 1 is stored)}`}
      controls={
        <>
          <Slider
            label="n"
            value={bits}
            min={2}
            max={5}
            unit=" addr bits"
            name="address lines"
            def="Number of address inputs; the ROM has 2ⁿ words."
            onChange={setBits}
          />
          <Slider
            label="addr"
            value={a}
            min={0}
            max={N - 1}
            unit=""
            name="address"
            def="Selected word."
            onChange={setAddr}
          />
          <Choice
            label="Memory contents"
            value={con}
            options={[
              ['square', 'x² table'],
              ['seg', '7-segment decoder'],
              ['sine', 'sine table'],
            ]}
            onChange={setCon}
          />
          <Note>
            The address decoder generates every minterm of the address bits; each ROM output bit is an OR of
            the minterms where a 1 is stored. So a 2ⁿ × m ROM implements any m functions of n variables — a
            truth table made of silicon (ROM, PROM, EPROM, flash). A PLA shrinks this by programming both the
            AND and OR planes, keeping only the product terms you need.
          </Note>
        </>
      }
    />
  )
}
export function MapLab() {
  const [At, setAt] = useState(14),
    [Wt, setWt] = useState(16),
    [Ac, setAc] = useState(12),
    [Wc, setWc] = useState(8)
  const Ac2 = Math.min(Ac, At),
    rows = 2 ** (At - Ac2),
    cols = Math.ceil(Wt / Wc),
    total = rows * cols,
    sel = At - Ac2
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const x0 = 110,
      cw = Math.min(90, (W - x0 - 20) / cols),
      rh = Math.min(48, (H - 90) / rows)
    text(
      g,
      `target ${(2 ** At).toLocaleString()} × ${Wt}  from  ${(2 ** Ac2).toLocaleString()} × ${Wc} chips`,
      10,
      20,
      C.yellow,
      13,
    )
    for (let r = 0; r < rows; r++) {
      const lo = r * 2 ** Ac2,
        hi = lo + 2 ** Ac2 - 1
      text(
        g,
        `${lo
          .toString(16)
          .toUpperCase()
          .padStart(Math.ceil(At / 4), '0')}–${hi
          .toString(16)
          .toUpperCase()
          .padStart(Math.ceil(At / 4), '0')}`,
        x0 - 8,
        44 + r * rh + rh / 2 + 4,
        C.axis,
        Math.min(11, rh - 4),
        'right',
      )
      for (let c = 0; c < cols; c++) {
        g.fillStyle = '#1b2740'
        g.strokeStyle = C.blue
        g.lineWidth = 1.5
        g.fillRect(x0 + c * cw + 2, 36 + r * rh + 2, cw - 4, rh - 4)
        g.strokeRect(x0 + c * cw + 2, 36 + r * rh + 2, cw - 4, rh - 4)
        if (rh > 16) text(g, `CS${r}`, x0 + c * cw + cw / 2, 36 + r * rh + rh / 2 + 4, C.text, 11, 'center')
      }
    }
    text(
      g,
      `top ${sel} address bit${sel === 1 ? '' : 's'} → ${sel}-to-${rows} decoder → chip selects CS0…CS${rows - 1}`,
      10,
      H - 40,
      C.orange,
      12,
    )
    text(
      g,
      `low ${Ac2} bits go to every chip; ${cols} chip${cols > 1 ? 's' : ''} side by side widen the word to ${cols * Wc} bits`,
      10,
      H - 18,
      C.cyan,
      12,
    )
  }
  return (
    <Lab2D
      title="Memory expansion: chips, address decoding and the memory map"
      sub="rows add words (decoder on the high address bits), columns add width"
      draw={draw}
      readout={`N_{chips}=\\dfrac{2^{${At}}\\times${Wt}}{2^{${Ac2}}\\times${Wc}}=${rows}\\times${cols}=${total}\\qquad \\text{decoder: }${sel}\\to${rows}`}
      controls={
        <>
          <Slider
            label="A_t"
            value={At}
            min={10}
            max={16}
            unit=" bits"
            name="target address bits"
            def="Address lines of the whole memory system."
            onChange={setAt}
          />
          <Slider
            label="W_t"
            value={Wt}
            min={4}
            max={32}
            step={4}
            unit=" bits"
            name="target word width"
            def="Data bus width of the memory system."
            onChange={setWt}
          />
          <Slider
            label="A_c"
            value={Ac2}
            min={10}
            max={Math.min(14, At)}
            unit=" bits"
            name="chip address bits"
            def="Address lines of one chip."
            onChange={setAc}
          />
          <Slider
            label="W_c"
            value={Wc}
            min={1}
            max={16}
            unit=" bits"
            name="chip width"
            def="Data bits per chip (×1, ×4, ×8 …)."
            onChange={setWc}
          />
          <Note>
            Rows extend <i>depth</i>: the extra high address bits drive a decoder whose outputs enable one row
            of chips (the hex range at the left is that row's slice of the memory map). Columns extend{' '}
            <i>width</i>: chips share address and select lines and each supplies a few data bits. This is the
            exact design problem of every microprocessor memory interface (see the Microprocessors course).
          </Note>
        </>
      }
    />
  )
}
export default function L15Memory() {
  return (
    <>
      <RomLab />
      <MapLab />
    </>
  )
}
