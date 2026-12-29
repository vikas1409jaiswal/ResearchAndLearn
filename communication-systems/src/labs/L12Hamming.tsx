import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L12Hamming() {
  const [v, set] = useVals({ m: 3, eb: 7 })
  const erfc = (z: number) => {
      const x = Math.abs(z),
        t = 1 / (1 + 0.5 * x),
        r =
          t *
          Math.exp(
            -x * x -
              1.26551223 +
              t *
                (1.00002368 +
                  t *
                    (0.37409196 +
                      t *
                        (0.09678418 +
                          t *
                            (-0.18628806 +
                              t *
                                (0.27886807 +
                                  t *
                                    (-1.13520398 +
                                      t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
          )
      return z >= 0 ? r : 2 - r
    },
    Qf = (x: number) => 0.5 * erfc(x / Math.SQRT2)
  const n = 2 ** v.m - 1,
    k = n - v.m,
    rate = k / n,
    bin = (nn: number, j: number) => {
      let c = 1
      for (let i = 1; i <= j; i++) c = (c * (nn - j + i)) / i
      return c
    }
  const unc = (d: number) => Qf(Math.sqrt(2 * 10 ** (d / 10))),
    pc = (d: number) => Qf(Math.sqrt(2 * rate * 10 ** (d / 10))),
    cod = (d: number) => {
      const p = pc(d)
      let s = 0
      for (let j = 2; j <= n; j++) s += j * bin(n, j) * p ** j * (1 - p) ** (n - j)
      return s / n
    }
  const lg = (x: number) => Math.log10(Math.max(x, 1e-12)),
    ds = lin(0, 12, 120)
  const need = (f: (d: number) => number) => {
      for (let d = 0; d <= 14; d += 0.01) if (f(d) < 1e-5) return d
      return NaN
    },
    gain = need(unc) - need(cod)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: ds, y: ds.map((d) => lg(unc(d))), color: C.orange, label: 'uncoded BPSK' },
          { x: ds, y: ds.map((d) => lg(cod(d))), color: C.blue, label: 'Hamming (' + n + ',' + k + ')' },
        ],
        opts: { xlabel: 'Eb/N0 [dB]', ylabel: 'log10 BER', xr: [0, 12], yr: [-7, -0.3] },
        mark: [v.eb, lg(cod(v.eb))],
      },
    ])
  }
  return (
    <Lab2D
      title="Coding gain of a Hamming code"
      sub="hard-decision (n, k) Hamming code versus uncoded BPSK"
      draw={draw}
      readout={`(n,k)=(${n},${k}),\\ R=k/n=${fmt(rate, 3)},\\ d_{min}=3,\\ t=1\\quad \\text{BER}_{unc}=${unc(v.eb).toExponential(2)}\\quad \\text{BER}_{coded}=${cod(v.eb).toExponential(2)}\\quad \\text{gain at }10^{-5}=${fmt(gain, 2)}\\ \\text{dB}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m"
            label={'m'}
            name="parity bits (n = 2^m − 1)"
            def="Number of check bits in each block. The block has 2^m − 1 bits, and one error in it can be corrected."
            min={3}
            max={6}
            step={1}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="eb"
            label={'E_b/N_0'}
            name="operating Eb/N0"
            def="Received energy per data bit divided by the noise power spectral density. The two bit-error rates are read at this value."
            min={0}
            max={12}
            step={0.5}
            unit=" dB"
          />
          <Note>
            {
              'A Hamming (n, k) code with n = 2^m − 1 corrects any single error in a block (minimum distance 3). Sending n coded bits for k data bits costs energy: each coded bit has energy R Eb, so the channel bit-error rate p = Q(sqrt(2 R Eb/N0)) is higher than uncoded, but the decoder fixes all single errors, so the data BER falls roughly as p² instead of p. The result is a coding gain at low BER (a fraction of a dB to about 1 dB at 10⁻⁵ for these short codes) and, below a certain Eb/N0, a loss. The BER here is the standard approximation (1/n) Σ j C(n, j) pʲ(1−p)ⁿ⁻ʲ for j ≥ 2 errors, assuming each uncorrectable block leaves about j bit errors. Stronger codes (BCH, Reed–Solomon, convolutional, turbo, LDPC) gain several dB.'
            }
          </Note>
        </>
      }
    />
  )
}
