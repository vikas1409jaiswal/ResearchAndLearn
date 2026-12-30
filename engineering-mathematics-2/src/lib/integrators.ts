// The amplification factor R(z), z = hλ, of one step of each method on y' = λy.
import { cadd, cmul, csub, type Cx } from '@shared/numeric'
import { quotient } from './complex.ts'

export type Integrator = 'euler' | 'rk2' | 'rk4' | 'backward' | 'trapezoid'

/** 1 + z + z²/2! + … + z^order/order! */
function series(z: Cx, order: number): Cx {
  let term: Cx = [1, 0],
    sum: Cx = [1, 0]
  for (let k = 1; k <= order; k++) {
    term = cmul(term, [z[0] / k, z[1] / k])
    sum = cadd(sum, term)
  }
  return sum
}

export const amplification: Record<Integrator, (z: Cx) => Cx> = {
  euler: (z) => series(z, 1),
  rk2: (z) => series(z, 2),
  rk4: (z) => series(z, 4),
  backward: (z) => quotient([1, 0], csub([1, 0], z)),
  trapezoid: (z) => quotient(cadd([1, 0], [z[0] / 2, z[1] / 2]), csub([1, 0], [z[0] / 2, z[1] / 2])),
}

/** y after n steps of size h for y' = λy, y(0) = 1, with λ real. */
export const solve = (method: Integrator, lambda: number, h: number, n: number): number[] => {
  const [r] = amplification[method]([h * lambda, 0])
  return Array.from({ length: n + 1 }, (_, k) => r ** k)
}
