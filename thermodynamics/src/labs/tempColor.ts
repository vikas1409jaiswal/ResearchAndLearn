/** Blue when cold, red when hot: for a gas at temperature T between lo and hi. */
export function tempColor(T: number, lo: number, hi: number) {
  const t = Math.min(1, Math.max(0, (T - lo) / (hi - lo)))
  return `hsl(${Math.round(220 * (1 - t))}, 70%, 48%)`
}
