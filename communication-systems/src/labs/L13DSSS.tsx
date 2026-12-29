import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L13DSSS() {
  const [v, set] = useVals({ Rb: 10, Rc: 10, req: 10, js: 20 })
  const Gp = 10 * Math.log10((v.Rc * 1000) / v.Rb),
    margin = Gp - v.req,
    js = lin(0, 50, 100),
    ebi = (j: number) => Gp - j,
    sinr = ebi(v.js),
    ok = sinr >= v.req
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: js, y: js.map(ebi), color: C.orange, label: 'Eb/I0 after despreading [dB]' },
          { x: [0, 50], y: [v.req, v.req], color: C.red, label: 'required Eb/N0' },
        ],
        opts: {
          xlabel: 'jammer-to-signal ratio J/S [dB]',
          ylabel: 'Eb/I0 [dB]',
          xr: [0, 50],
          yr: [-20, Math.max(Gp + 5, 20)],
        },
        mark: [v.js, sinr],
      },
    ])
  }
  return (
    <Lab2D
      title="Direct-sequence spread spectrum: processing gain and jamming margin"
      sub="how spreading buys resistance to a narrowband jammer"
      draw={draw}
      readout={`G_p=\\dfrac{R_c}{R_b}=${fmt(Gp, 1)}\\ \\text{dB}\\quad \\text{jamming margin}=G_p-(E_b/N_0)_{req}=${fmt(margin, 1)}\\ \\text{dB}\\quad \\dfrac{E_b}{I_0}=G_p-J/S=${fmt(sinr, 1)}\\ \\text{dB}\\ ${ok ? '\\\\ \\\\text{(link works)}' : '\\\\ \\\\text{(jammed)}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Rb"
            label={'R_b'}
            name="data rate"
            def="Data bits sent each second. A lower data rate at the same chip rate gives a larger processing gain."
            min={1}
            max={100}
            step={1}
            unit=" kbit/s"
          />
          <Sl
            v={v}
            set={set}
            k="Rc"
            label={'R_c'}
            name="chip rate"
            def="Pseudo-noise chips sent each second. It sets the spread bandwidth and, divided by the data rate, the processing gain."
            min={0.1}
            max={100}
            step={0.1}
            unit=" Mchip/s"
          />
          <Sl
            v={v}
            set={set}
            k="req"
            label={'(E_b/N_0)_{req}'}
            name="required Eb/N0"
            def="Smallest energy per bit to noise density ratio at which the receiver still meets its error rate."
            min={3}
            max={15}
            step={0.5}
            unit=" dB"
          />
          <Sl
            v={v}
            set={set}
            k="js"
            label={'J/S'}
            name="jammer-to-signal power ratio"
            def="Jammer power divided by the wanted signal power at the receiver input. The link works while it stays below the jamming margin."
            min={0}
            max={50}
            step={1}
            unit=" dB"
          />
          <Note>
            {
              'Direct-sequence spread spectrum multiplies each data bit by a fast pseudo-noise (PN) chip sequence, so the transmitted bandwidth is the chip rate Rc instead of the bit rate Rb. The receiver multiplies by the same sequence: the wanted signal collapses back to the narrow data band while a narrowband jammer, uncorrelated with the PN code, is spread over Rc. The processing gain Gp = Rc/Rb = Tb/Tc therefore directly reduces the jammer’s effective power, and the jamming margin Gp − (Eb/N0)req − losses is how much stronger than the signal a jammer may be before the link fails. The same idea gives low-probability-of-intercept, multipath resistance and code-division multiple access (CDMA, GPS).'
            }
          </Note>
        </>
      }
    />
  )
}
