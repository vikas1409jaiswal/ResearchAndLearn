// Torsion, bending, shear and curved members (spec 14, group B). Lengths in mm, forces in N, stresses in MPa
// unless a function says otherwise.

// ---- Torsion ----

export const polarJ = (D: number, d = 0) => (Math.PI * (D ** 4 - d ** 4)) / 32

/** Round shaft of outer diameter D and bore d under torque T (N·mm), length L, shear modulus G */
export function shaft({ T, D, d, L, G }: { T: number; D: number; d: number; L: number; G: number }) {
  const J = polarJ(D, d)
  return { J, tauMax: (T * D) / (2 * J), tauAt: (r: number) => (T * r) / J, twist: (T * L) / (G * J) }
}

/** Thin closed tube: q = T/2A, A enclosed by the wall's centreline; `dsOverT` is the integral of ds/t round it */
export function bredt({
  T,
  area,
  t,
  dsOverT,
  G,
}: {
  T: number
  area: number
  t: number
  dsOverT: number
  G: number
}) {
  const q = T / (2 * area)
  return { q, tau: q / t, twistPerLength: (T * dsOverT) / (4 * area * area * G) }
}

// ---- Unsymmetric bending of a section with two axes of symmetry: y up, z across ----

/**
 * Moment M (N·mm) whose vector is turned `angle` radians from the z axis towards y. Iz resists bending in the
 * vertical plane, Iy in the horizontal one. A positive Mz compresses the top (y > 0).
 */
export function skewBending(M: number, angle: number, Iz: number, Iy: number) {
  const Mz = M * Math.cos(angle),
    My = M * Math.sin(angle)
  return {
    Mz,
    My,
    stress: (y: number, z: number) => (-Mz * y) / Iz + (My * z) / Iy,
    /** Angle of the neutral axis from z towards y, radians */
    neutral: Math.atan2(Iz * Math.sin(angle), Iy * Math.cos(angle)),
  }
}

// ---- Shear centre of a thin channel ----

/**
 * Channel with flanges of width b and thickness tf, web of depth h and thickness tw, b and h measured between
 * centrelines. e is the distance of the shear centre from the web's centreline, on the side away from the flanges.
 */
export function channel(b: number, h: number, tf: number, tw: number) {
  const I = (tw * h ** 3) / 12 + (b * tf * h * h) / 2
  const e = (3 * b * b * tf) / (h * tw + 6 * b * tf)
  /** Shear flow in a flange at distance s from its free tip, under shear force V */
  const flangeFlow = (V: number, s: number) => (V * s * tf * h) / (2 * I)
  /** Shear flow in the web at height y from the middle */
  const webFlow = (V: number, y: number) => (V * ((b * tf * h) / 2 + (tw / 2) * ((h * h) / 4 - y * y))) / I
  return { I, e, flangeFlow, webFlow }
}

// ---- Curved beam of trapezoidal section ----

/**
 * Inner radius ri, depth h, width bi at the inner face and bo at the outer. rc is the radius of the centroid, R of
 * the neutral surface in pure bending, e = rc − R.
 */
export function curvedSection(ri: number, h: number, bi: number, bo: number) {
  const ro = ri + h
  const A = ((bi + bo) * h) / 2
  const c1 = (bo - bi) / h,
    c0 = bi - c1 * ri
  const R = A / (c0 * Math.log(ro / ri) + c1 * h)
  const rc = ri + (h * (bi + 2 * bo)) / (3 * (bi + bo))
  const I = (h ** 3 * (bi * bi + 4 * bi * bo + bo * bo)) / (36 * (bi + bo))
  return { ro, A, R, rc, e: rc - R, I, width: (r: number) => c0 + c1 * r }
}

/**
 * Stress at radius r of a hook carrying P along a line through the centre of curvature: axial force P plus the
 * straightening moment P·rc. `straight` is what the straight-beam formula would give.
 */
export function hookStress(s: ReturnType<typeof curvedSection>, P: number, r: number) {
  return {
    curved: P / s.A + (P * s.rc * (s.R - r)) / (s.A * s.e * r),
    straight: P / s.A + (P * s.rc * (s.rc - r)) / s.I,
  }
}

// ---- Shear in an I-section (a rectangle is the case tw = b) ----

/** Shear stress at height y from the middle, b and h overall, under shear force V: τ = V Q / (I t), exactly */
export function iShear(V: number, y: number, b: number, h: number, tf: number, tw: number) {
  const half = h / 2,
    web = half - tf
  const I = (b * h ** 3 - (b - tw) * (h - 2 * tf) ** 3) / 12
  const inFlange = Math.abs(y) > web
  const Q = inFlange
    ? (b * (half ** 2 - y ** 2)) / 2
    : (b * (half ** 2 - web ** 2) + tw * (web ** 2 - y ** 2)) / 2
  return (V * Q) / (I * (inFlange ? b : tw))
}
