/** Approximate saturated/superheated steam properties (teaching accuracy, a few %): IF97 saturation line + fitted hf, Watson hfg. */
const N = [
  0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.1202082470247e5, -0.32325550322333e7,
  0.1491510861353e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3,
]
/** Saturation temperature (°C) at pressure p (MPa). */
export function Tsat(p: number): number {
  const b = Math.pow(p, 0.25),
    E = b * b + N[2] * b + N[5],
    F = N[0] * b * b + N[3] * b + N[6],
    G = N[1] * b * b + N[4] * b + N[7]
  const D = (2 * G) / (-F - Math.sqrt(F * F - 4 * E * G))
  return (N[9] + D - Math.sqrt((N[9] + D) ** 2 - 4 * (N[8] + N[9] * D))) / 2 - 273.15
}
/** Saturation pressure (MPa) at T (°C). */
export function Psat(Tc: number): number {
  const T = Tc + 273.15,
    th = T + N[8] / (T - N[9]),
    A = th * th + N[0] * th + N[1],
    B = N[2] * th * th + N[3] * th + N[4],
    C = N[5] * th * th + N[6] * th + N[7]
  return Math.pow((2 * C) / (-B + Math.sqrt(B * B - 4 * A * C)), 4)
}
// hf(T) = a T + b T^2 + c T^3 fitted through (100,419.1), (200,852.4), (311,1408)
const fit = (() => {
  const M = [
    [100, 1e4, 1e6, 419.1],
    [200, 4e4, 8e6, 852.4],
    [311, 96721, 30079631, 1408],
  ]
  for (let i = 0; i < 3; i++) {
    const p = M[i][i]
    for (let j = i; j < 4; j++) M[i][j] /= p
    for (let k = 0; k < 3; k++)
      if (k !== i) {
        const f = M[k][i]
        for (let j = i; j < 4; j++) M[k][j] -= f * M[i][j]
      }
  }
  return [M[0][3], M[1][3], M[2][3]]
})()
export const hf = (T: number) => fit[0] * T + fit[1] * T * T + fit[2] * T ** 3
export const hfg = (T: number) => 2257 * Math.pow(Math.max(373.95 - T, 0) / 273.95, 0.38)
export const hg = (T: number) => hf(T) + hfg(T)
const dhf = (T: number) => fit[0] + 2 * fit[1] * T + 3 * fit[2] * T * T
export function sf(T: number): number {
  let s = 0
  const n = 60,
    h = T / n
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * h
    s += (dhf(t) / (t + 273.15)) * h
  }
  return s
}
export const sfg = (T: number) => hfg(T) / (T + 273.15)
export const sg = (T: number) => sf(T) + sfg(T)
export const cpSteam = (p: number) => 2.1 + 0.14 * p
/** Superheated steam at (p MPa, T °C) → h, s (ideal-gas-like extension of the saturated vapour). */
export function superheat(p: number, T: number) {
  const Ts = Tsat(p)
  const dT = Math.max(0, T - Ts)
  return { h: hg(Ts) + cpSteam(p) * dT, s: sg(Ts) + cpSteam(p) * Math.log((T + 273.15) / (Ts + 273.15)) }
}
