import { add, type Vec3 } from './vec.ts'

export interface CamSpec {
  dist?: number
  /** Angle from the x axis in the x–y plane, degrees */
  az?: number
  /** Angle above the x–y plane, degrees */
  el?: number
  target?: Vec3
}

export const DEFAULT_CAM: Required<CamSpec> = { dist: 7, az: -50, el: 24, target: [0, 0, 0.5] }

/** Preset views, with Z up. The top view is just short of 90°, where "up" would have no direction. */
export const VIEWS = {
  front: { az: -90, el: 0 },
  side: { az: 0, el: 0 },
  top: { az: -90, el: 89.9 },
  iso: { az: -45, el: 35.26 },
} as const
export type ViewName = keyof typeof VIEWS | 'reset'

export function cameraPosition({ dist, az, el, target }: Required<CamSpec>): Vec3 {
  const d = Math.PI / 180
  const flat = dist * Math.cos(el * d)
  return add(target, [flat * Math.cos(az * d), flat * Math.sin(az * d), dist * Math.sin(el * d)])
}
