import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L07Laplace() {
  const [v, set] = useVals({ Vt: 100, Vb: 0, Vl: 0, Vr: 0 })
  const N = 33,
    U: number[][] = Array.from({ length: N }, () => new Array(N).fill((v.Vt + v.Vb + v.Vl + v.Vr) / 4))
  for (let i = 0; i < N; i++) {
    U[0][i] = v.Vt
    U[N - 1][i] = v.Vb
    U[i][0] = v.Vl
    U[i][N - 1] = v.Vr
  }
  U[0][0] = (v.Vt + v.Vl) / 2
  U[0][N - 1] = (v.Vt + v.Vr) / 2
  U[N - 1][0] = (v.Vb + v.Vl) / 2
  U[N - 1][N - 1] = (v.Vb + v.Vr) / 2
  for (let it = 0; it < 220; it++)
    for (let i = 1; i < N - 1; i++)
      for (let j = 1; j < N - 1; j++)
        U[i][j] += 1.85 * (0.25 * (U[i - 1][j] + U[i + 1][j] + U[i][j - 1] + U[i][j + 1]) - U[i][j])
  const mid = U[(N - 1) / 2][(N - 1) / 2],
    avg = (v.Vt + v.Vb + v.Vl + v.Vr) / 4,
    lo = Math.min(v.Vt, v.Vb, v.Vl, v.Vr),
    hi = Math.max(v.Vt, v.Vb, v.Vl, v.Vr, lo + 1)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cs = Math.min(W - 160, H - 60) / N,
      x0 = 40,
      y0 = 30
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const t = (U[i][j] - lo) / (hi - lo)
        g.fillStyle =
          'rgb(' +
          Math.round(255 * t) +
          ',' +
          Math.round(70 + 60 * (1 - Math.abs(2 * t - 1))) +
          ',' +
          Math.round(255 * (1 - t)) +
          ')'
        g.fillRect(x0 + j * cs, y0 + i * cs, cs + 0.5, cs + 0.5)
      }
    g.strokeStyle = C.axis
    g.strokeRect(x0, y0, N * cs, N * cs)
    text(g, 'top ' + v.Vt + ' V', x0 + N * cs * 0.4, y0 - 8, C.text, 12)
    text(g, 'bottom ' + v.Vb + ' V', x0 + N * cs * 0.4, y0 + N * cs + 16, C.text, 12)
    text(g, 'right ' + v.Vr + ' V', x0 + N * cs + 8, y0 + (N * cs) / 2, C.text, 12)
    text(g, 'left ' + v.Vl + ' V', 2, y0 + (N * cs) / 2 + 4, C.text, 11)
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(x0 + (N * cs) / 2, y0 + (N * cs) / 2, 4, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Laplace’s equation by finite differences"
      sub="potential in a square box with four wall potentials; superposition gives the centre value"
      draw={draw}
      readout={`\\nabla^2V=\\dfrac{\\partial^2V}{\\partial x^2}+\\dfrac{\\partial^2V}{\\partial y^2}=0\\quad V_{ij}=\\tfrac14(V_{i\\pm1,j}+V_{i,j\\pm1})\\quad V_{centre}=${fmt(mid, 2)}\\ \\text{V}\\ \\ (\\text{mean of the four walls}=${fmt(avg, 2)}\\ \\text{V})`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="Vt"
            label={'V_{top}'}
            name="top wall"
            def="Fixed potential of the top wall of the box."
            min={-100}
            max={100}
            step={10}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="Vb"
            label={'V_{bottom}'}
            name="bottom wall"
            def="Fixed potential of the bottom wall of the box."
            min={-100}
            max={100}
            step={10}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="Vl"
            label={'V_{left}'}
            name="left wall"
            def="Fixed potential of the left wall of the box."
            min={-100}
            max={100}
            step={10}
            unit=" V"
          />
          <Sl
            v={v}
            set={set}
            k="Vr"
            label={'V_{right}'}
            name="right wall"
            def="Fixed potential of the right wall of the box."
            min={-100}
            max={100}
            step={10}
            unit=" V"
          />
          <Note>
            {
              'Between conductors with no free charge the potential satisfies Laplace’s equation, whose solution is determined uniquely by the boundary values. Replacing the derivatives by differences shows that the potential at each interior node equals the average of its four neighbours: iterate (here SOR relaxation) until nothing changes. By the symmetry of the square and the linearity of the equation, the centre potential is exactly the average of the four wall potentials, because the four single-wall problems have equal centre values. Colour runs from the lowest to the highest wall potential; the white dot marks the centre.'
            }
          </Note>
        </>
      }
    />
  )
}
