import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L05Mixture() {
  const [v, set] = useVals({ y: 1.87, phi: 0.9 })
  const afs = (138.28 * (1 + v.y / 4)) / (12.011 + 1.008 * v.y),
    afr = afs / v.phi
  const comp = (ph: number) => {
    const aa = (1 + v.y / 4) / ph
    if (ph <= 1) {
      const n = [1, v.y / 2, aa - (1 + v.y / 4), 3.773 * aa, 0, 0],
        s = n.reduce((x, z) => x + z, 0)
      return n.map((z) => (100 * z) / s)
    }
    const ac = aa - v.y / 4,
      co2 = Math.max(0, 2 * ac - 1),
      co = Math.max(0, 2 - 2 * ac),
      n = [co2, v.y / 2, 0, 3.773 * aa, co, 0],
      s = n.reduce((x, z) => x + z, 0)
    return n.map((z) => (100 * z) / s)
  }
  const phs = lin(0.5, 1.5, 100),
    cc = comp(v.phi),
    idx = (k: number) => phs.map((p) => comp(p)[k])
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [
          { x: phs, y: idx(0), color: C.blue, label: 'CO2' },
          { x: phs, y: idx(1), color: C.green, label: 'H2O' },
          { x: phs, y: idx(2), color: C.orange, label: 'O2' },
          { x: phs, y: idx(4), color: C.red, label: 'CO' },
        ],
        opts: { xlabel: 'equivalence ratio φ', ylabel: 'mole fraction [%]', xr: [0.5, 1.5] },
        mark: [v.phi, cc[0]],
      },
    ])
  }
  return (
    <Lab2D
      title="Fuel–air mixtures: stoichiometry and burned-gas composition"
      sub="fuel CHy burned with air at equivalence ratio φ (no dissociation)"
      draw={draw}
      readout={`(A/F)_s=\\dfrac{138.28(1+y/4)}{12.011+1.008y}=${fmt(afs, 2)}\\quad (A/F)=${fmt(afr, 2)}\\quad \\lambda=\\dfrac1\\phi=${fmt(1 / v.phi, 2)}\\quad \\text{CO}_2=${fmt(cc[0], 1)}\\%,\\ \\text{O}_2=${fmt(cc[2], 1)}\\%,\\ \\text{CO}=${fmt(cc[4], 1)}\\%`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="y"
            label={'y'}
            name="fuel H/C ratio (CHy)"
            def="Hydrogen atoms per carbon atom in the fuel. It is about 1.87 for gasoline and 4 for methane."
            min={0}
            max={4}
            step={0.05}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="phi"
            label={'\\phi'}
            name="equivalence ratio"
            def="Actual fuel–air ratio divided by the stoichiometric one. Below 1 the mixture is lean, above 1 it is rich."
            min={0.5}
            max={1.5}
            step={0.01}
            unit=""
          />
          <Note>
            {
              'For a fuel CHy burned with air (O2 + 3.773 N2) the stoichiometric air–fuel ratio is 138.28 (1 + y/4)/(12.011 + 1.008 y): 14.6 for gasoline (y ≈ 1.87), 17.2 for methane, 15.0 for diesel-like CH1.8. Lean (φ below 1): excess O2 in the exhaust; rich: not enough oxygen, carbon ends as CO. This simplified model ignores dissociation (which matters above about 2000 K) and the H2 formed in rich mixtures, so rich-side CO is somewhat overstated. Excess air ratio λ = 1/φ.'
            }
          </Note>
        </>
      }
    />
  )
}
