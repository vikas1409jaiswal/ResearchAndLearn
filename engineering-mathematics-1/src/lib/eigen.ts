/** Eigenvalues and eigenvectors of the matrix [[a, b], [c, d]]. */
export type Eigen2 =
  | { real: true; values: [number, number]; vectors: [number, number][] }
  | { real: false; re: number; im: number }

export function eigen2(a: number, b: number, c: number, d: number): Eigen2 {
  const mean = (a + d) / 2
  const disc = ((a - d) / 2) ** 2 + b * c
  if (disc < -1e-12) return { real: false, re: mean, im: Math.sqrt(-disc) }
  const root = Math.sqrt(Math.max(disc, 0))
  const values: [number, number] = [mean + root, mean - root]
  const unit = (x: number, y: number): [number, number] => [x / Math.hypot(x, y), y / Math.hypot(x, y)]
  const vectorFor = (l: number): [number, number] | null => {
    if (Math.abs(b) > 1e-12 || Math.abs(l - a) > 1e-9) {
      // from the first row, or from the second when the first says nothing
      if (Math.hypot(b, l - a) > 1e-9) return unit(b, l - a)
    }
    if (Math.hypot(l - d, c) > 1e-9) return unit(l - d, c)
    return null
  }
  if (root < 1e-9) {
    const only = vectorFor(mean)
    // a multiple of the identity keeps every direction
    return {
      real: true,
      values,
      vectors: only
        ? [only]
        : [
            [1, 0],
            [0, 1],
          ],
    }
  }
  return { real: true, values, vectors: values.map((l) => vectorFor(l)!) }
}
