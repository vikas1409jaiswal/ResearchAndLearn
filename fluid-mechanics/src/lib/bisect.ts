/** The point between lo and hi where rises turns true. */
export function bisect(rises: (x: number) => boolean, lo: number, hi: number) {
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    if (rises(m)) hi = m
    else lo = m
  }
  return (lo + hi) / 2
}
