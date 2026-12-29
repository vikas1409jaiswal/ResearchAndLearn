/** Quine–McCluskey minimiser for up to ~6 variables, with don't-cares. */
export interface Imp {
  val: number
  mask: number
  m: number[]
}
const key = (i: Imp) => i.mask + ':' + i.val
export function qm(n: number, ones: number[], dcs: number[] = []) {
  let cur: Imp[] = [...new Set([...ones, ...dcs])]
    .sort((a, b) => a - b)
    .map((m) => ({ val: m, mask: 0, m: [m] }))
  const columns: Imp[][] = [cur],
    primes: Imp[] = []
  while (cur.length) {
    const used = new Set<string>(),
      next = new Map<string, Imp>()
    for (let i = 0; i < cur.length; i++)
      for (let j = i + 1; j < cur.length; j++) {
        const a = cur[i],
          b = cur[j]
        if (a.mask !== b.mask) continue
        const d = a.val ^ b.val
        if (d && (d & (d - 1)) === 0) {
          const c: Imp = {
            val: a.val & ~d,
            mask: a.mask | d,
            m: [...new Set([...a.m, ...b.m])].sort((x, y) => x - y),
          }
          next.set(key(c), c)
          used.add(key(a))
          used.add(key(b))
        }
      }
    for (const a of cur) if (!used.has(key(a))) primes.push(a)
    cur = [...next.values()]
    if (cur.length) columns.push(cur)
  }
  const covers = (p: Imp, m: number) => p.m.includes(m)
  const essential: Imp[] = []
  for (const m of ones) {
    const c = primes.filter((p) => covers(p, m))
    if (c.length === 1 && !essential.includes(c[0])) essential.push(c[0])
  }
  const chosen = [...essential]
  let left = ones.filter((m) => !chosen.some((p) => covers(p, m)))
  while (left.length) {
    let best = primes[0],
      bs = -1
    for (const p of primes) {
      if (chosen.includes(p)) continue
      const sc = left.filter((m) => covers(p, m)).length * 10 - popcount(p.mask ^ ((1 << n) - 1))
      if (sc > bs) {
        bs = sc
        best = p
      }
    }
    chosen.push(best)
    left = left.filter((m) => !covers(best, m))
  }
  return { columns, primes, essential, cover: chosen }
}
export const popcount = (x: number) => {
  let c = 0
  while (x) {
    c += x & 1
    x >>= 1
  }
  return c
}
export const impStr = (p: Imp, n: number) => {
  let s = ''
  for (let b = n - 1; b >= 0; b--) s += (p.mask >> b) & 1 ? '-' : (p.val >> b) & 1 ? '1' : '0'
  return s
}
export const impTerm = (p: Imp, n: number, names = 'ABCDEF') => {
  let s = ''
  for (let b = n - 1; b >= 0; b--)
    if (!((p.mask >> b) & 1)) s += names[n - 1 - b] + ((p.val >> b) & 1 ? '' : "'")
  return s || '1'
}
export const sop = (cover: Imp[], n: number, names?: string) =>
  cover.length ? cover.map((p) => impTerm(p, n, names)).join(' + ') : '0'
