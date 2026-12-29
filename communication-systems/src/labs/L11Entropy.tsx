import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L11Entropy() {
  const [v, set] = useVals({ p: 0.11 })
  const h = (x: number) => (x <= 0 || x >= 1 ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x)),
    ps = lin(0.005, 0.995, 200),
    Hp = h(v.p),
    Cb = 1 - Hp
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ps, y: ps.map(h), color: C.orange, label: 'H(p) [bit]' },
          { x: ps, y: ps.map((x) => 1 - h(x)), color: C.blue, label: 'BSC capacity 1 − H(p)' },
        ],
        opts: { xlabel: 'p', ylabel: 'bit per symbol', xr: [0, 1], yr: [0, 1.05] },
        mark: [v.p, Hp],
      },
    ])
  }
  return (
    <Lab2D
      title="Entropy and the binary symmetric channel"
      sub="information content of a source; capacity of a noisy binary channel"
      draw={draw}
      readout={`H(p)=-p\\log_2p-(1-p)\\log_2(1-p)=${fmt(Hp, 4)}\\ \\text{bit}\\quad C_{BSC}=1-H(p)=${fmt(Cb, 4)}\\ \\text{bit/use}\\quad \\text{max entropy at }p=\\tfrac12:\\ 1\\ \\text{bit}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="p"
            label={'p'}
            name="probability / crossover probability"
            def="For the source, the probability of one of its two symbols. For the channel, the probability that a bit arrives inverted."
            min={0.01}
            max={0.5}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'The entropy H = −Σ pi log2 pi is the average information per symbol and the smallest average number of bits per symbol any lossless code can reach (Huffman codes approach it, always within 1 bit). For a binary source it peaks at 1 bit when the two symbols are equally likely and is 0 for a certain outcome. A binary symmetric channel flips each bit with probability p; its capacity C = 1 − H(p) is the highest rate (bits per use) at which reliable coding is possible: p = 0.11 already costs half the capacity, and p = 0.5 gives zero (the output is independent of the input). Channel coding with rate below C can make the error probability arbitrarily small.'
            }
          </Note>
        </>
      }
    />
  )
}
