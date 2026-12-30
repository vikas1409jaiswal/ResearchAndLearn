import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { num } from '../lib/math'
import { C, text } from '@shared/draw'

type Ob = [number, number, number] // x, y, r
const W = 10,
  H = 7,
  NX = 50,
  NY = 35,
  CELL = W / NX

function obstacles(preset: string, ox: number, oy: number): Ob[] {
  if (preset === 'trap')
    return [
      [5.4, 3.5, 0.55],
      [5.4, 2.6, 0.55],
      [5.4, 4.4, 0.55],
      [5.4, 1.7, 0.55],
      [5.4, 5.3, 0.55],
      [4.6, 1.7, 0.55],
      [4.6, 5.3, 0.55],
    ]
  return [
    [ox, oy, 0.8],
    [5.2, 4.8, 0.7],
    [6.8, 2.0, 0.9],
    [3.5, 2.2, 0.5],
  ]
}
function potentialPath(
  s: [number, number],
  g: [number, number],
  obs: Ob[],
  katt: number,
  krep: number,
  rho0: number,
) {
  const pts: [number, number][] = [s]
  let [x, y] = s
  let stuck = false
  for (let i = 0; i < 1500; i++) {
    let fx = katt * (g[0] - x),
      fy = katt * (g[1] - y)
    for (const [cx, cy, r] of obs) {
      const dx = x - cx,
        dy = y - cy,
        d = Math.max(0.05, Math.hypot(dx, dy) - r)
      if (d < rho0) {
        const m = (krep * (1 / d - 1 / rho0)) / (d * d)
        fx += (m * dx) / Math.hypot(dx, dy)
        fy += (m * dy) / Math.hypot(dx, dy)
      }
    }
    const n = Math.hypot(fx, fy)
    if (Math.hypot(g[0] - x, g[1] - y) < 0.08) break
    if (n < 0.04) {
      stuck = true
      break
    }
    x += (fx / n) * 0.05
    y += (fy / n) * 0.05
    pts.push([x, y])
  }
  return { pts, stuck, reached: Math.hypot(g[0] - x, g[1] - y) < 0.15 }
}
function astar(s: [number, number], g: [number, number], obs: Ob[], infl: number) {
  const free = (i: number, j: number) =>
    i >= 0 &&
    j >= 0 &&
    i < NX &&
    j < NY &&
    obs.every(([cx, cy, r]) => Math.hypot((i + 0.5) * CELL - cx, (j + 0.5) * CELL - cy) > r + infl)
  const idx = (i: number, j: number) => j * NX + i
  const si = Math.floor(s[0] / CELL),
    sj = Math.floor(s[1] / CELL),
    gi = Math.floor(g[0] / CELL),
    gj = Math.floor(g[1] / CELL)
  const gc = new Float64Array(NX * NY).fill(Infinity),
    from = new Int32Array(NX * NY).fill(-1),
    closed = new Uint8Array(NX * NY)
  const open: [number, number][] = [[0, idx(si, sj)]]
  gc[idx(si, sj)] = 0
  const hh = (i: number, j: number) => Math.hypot(i - gi, j - gj)
  let found = false,
    expanded = 0
  while (open.length) {
    open.sort((a, b) => a[0] - b[0])
    const [, cur] = open.shift()!
    if (closed[cur]) continue
    closed[cur] = 1
    expanded++
    const ci = cur % NX,
      cj = Math.floor(cur / NX)
    if (ci === gi && cj === gj) {
      found = true
      break
    }
    for (let di = -1; di <= 1; di++)
      for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue
        const ni = ci + di,
          nj = cj + dj
        if (!free(ni, nj) || closed[idx(ni, nj)]) continue
        const ng = gc[cur] + Math.hypot(di, dj)
        if (ng < gc[idx(ni, nj)]) {
          gc[idx(ni, nj)] = ng
          from[idx(ni, nj)] = cur
          open.push([ng + hh(ni, nj), idx(ni, nj)])
        }
      }
  }
  const path: [number, number][] = []
  if (found)
    for (let c = idx(gi, gj); c >= 0; c = from[c])
      path.push([((c % NX) + 0.5) * CELL, (Math.floor(c / NX) + 0.5) * CELL])
  return { path: path.reverse(), closed, found, expanded, cost: found ? gc[idx(gi, gj)] * CELL : 0 }
}

export default function L26PathPlanning() {
  const [v, set] = useVals({
    mode: 'astar',
    preset: 'scatter',
    sx: 1,
    sy: 1,
    gx: 8.8,
    gy: 5.8,
    ox: 2.8,
    oy: 4.2,
    katt: 1,
    krep: 1.2,
    rho0: 1.2,
    infl: 0.25,
  })
  const obs = useMemo(() => obstacles(v.preset, v.ox, v.oy), [v.preset, v.ox, v.oy])
  const s: [number, number] = [v.sx, v.sy],
    g: [number, number] = v.preset === 'trap' ? [8.8, v.gy] : [v.gx, v.gy]
  if (v.preset === 'trap') s[0] = Math.min(s[0], 3.5)
  const pf = useMemo(
    () => potentialPath(s, g, obs, v.katt, v.krep, v.rho0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s[0], s[1], g[0], g[1], obs, v.katt, v.krep, v.rho0],
  )
  const as = useMemo(() => astar(s, g, obs, v.infl), [s[0], s[1], g[0], g[1], obs, v.infl]) // eslint-disable-line
  const draw = (gx: CanvasRenderingContext2D, w: number, h: number) => {
    gx.fillStyle = C.bg
    gx.fillRect(0, 0, w, h)
    const k = Math.min(w / W, h / H) * 0.96,
      ox = (w - W * k) / 2,
      oy = (h - H * k) / 2 + H * k
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    gx.strokeStyle = C.axis
    gx.strokeRect(ox, oy - H * k, W * k, H * k)
    if (v.mode === 'astar') {
      gx.fillStyle = 'rgba(79,214,232,.13)'
      for (let i = 0; i < NX; i++)
        for (let j = 0; j < NY; j++)
          if (as.closed[j * NX + i])
            gx.fillRect(...P(i * CELL, (j + 1) * CELL), CELL * k + 0.5, CELL * k + 0.5)
    }
    obs.forEach(([cx, cy, r]) => {
      if (v.mode === 'astar') {
        gx.strokeStyle = 'rgba(255,85,96,.4)'
        gx.setLineDash([3, 3])
        gx.beginPath()
        gx.arc(...P(cx, cy), (r + v.infl) * k, 0, 2 * Math.PI)
        gx.stroke()
        gx.setLineDash([])
      }
      if (v.mode === 'potential') {
        gx.strokeStyle = 'rgba(255,179,71,.25)'
        gx.beginPath()
        gx.arc(...P(cx, cy), (r + v.rho0) * k, 0, 2 * Math.PI)
        gx.stroke()
      }
      gx.fillStyle = 'rgba(255,85,96,.5)'
      gx.beginPath()
      gx.arc(...P(cx, cy), r * k, 0, 2 * Math.PI)
      gx.fill()
      gx.strokeStyle = C.red
      gx.lineWidth = 2
      gx.stroke()
    })
    const pts = v.mode === 'astar' ? as.path : pf.pts
    gx.strokeStyle = v.mode === 'astar' ? C.green : pf.reached ? C.green : C.orange
    gx.lineWidth = 3
    gx.beginPath()
    pts.forEach((p, i) => (i ? gx.lineTo(...P(...p)) : gx.moveTo(...P(...p))))
    gx.stroke()
    gx.fillStyle = C.blue
    gx.beginPath()
    gx.arc(...P(...s), 7, 0, 2 * Math.PI)
    gx.fill()
    text(gx, 'start', P(...s)[0] + 10, P(...s)[1] - 8, C.blue)
    gx.fillStyle = C.green
    gx.beginPath()
    gx.arc(...P(...g), 7, 0, 2 * Math.PI)
    gx.fill()
    text(gx, 'goal', P(...g)[0] + 10, P(...g)[1] - 8, C.green)
    if (v.mode === 'potential' && !pf.reached) text(gx, '✗ trapped in a local minimum', 14, 22, C.orange, 14)
    if (v.mode === 'astar' && !as.found) text(gx, '✗ no path exists', 14, 22, C.red, 14)
  }
  const len = (p: [number, number][]) =>
    p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0)
  return (
    <Lab2D
      title="Path planning among obstacles: potential field vs A*"
      sub="local vs global"
      draw={draw}
      readout={
        v.mode === 'astar'
          ? `\\text{A*: }f=g+h,\\ h=\\text{Euclidean}\\quad \\text{expanded}=${as.expanded}\\ \\text{cells},\\ \\text{length}=${as.found ? num(as.cost, 2) : '-'}\\ \\text{m}`
          : `F=-\\nabla U_{att}-\\nabla U_{rep},\\ U_{att}=\\tfrac12k_a\\|q-q_g\\|^2,\\ U_{rep}=\\tfrac12k_r\\big(\\tfrac1\\rho-\\tfrac1{\\rho_0}\\big)^2\\quad \\text{length}=${num(len(pf.pts), 2)}\\ \\text{m}\\ ${pf.reached ? '(reached)' : '(stuck)'}`
      }
      controls={
        <>
          <Choice
            label="Planner"
            value={v.mode}
            options={[
              ['astar', 'A* grid search'],
              ['potential', 'potential field'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          <Choice
            label="Obstacle layout"
            value={v.preset}
            options={[
              ['scatter', 'scattered obstacles'],
              ['trap', 'U-trap'],
            ]}
            onChange={(x) => set('preset', x)}
          />
          <Slider
            label="x_{start}"
            name="start x"
            def="Start position, x."
            value={v.sx}
            min={0.5}
            max={9.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('sx', x)}
          />
          <Slider
            label="y_{start}"
            name="start y"
            def="Start position, y."
            value={v.sy}
            min={0.5}
            max={6.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('sy', x)}
          />
          <Slider
            label="x_{goal}"
            name="goal x"
            def="Goal position, x (fixed at the far side in the trap layout)."
            value={v.gx}
            min={0.5}
            max={9.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('gx', x)}
          />
          <Slider
            label="y_{goal}"
            name="goal y"
            def="Goal position, y."
            value={v.gy}
            min={0.5}
            max={6.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('gy', x)}
          />
          {v.preset === 'scatter' && (
            <>
              <Slider
                label="x_{obs1}"
                name="obstacle 1 x"
                def="Drag the first obstacle around."
                value={v.ox}
                min={0.5}
                max={9.5}
                step={0.1}
                unit=" m"
                onChange={(x) => set('ox', x)}
              />
              <Slider
                label="y_{obs1}"
                name="obstacle 1 y"
                def="Drag the first obstacle around."
                value={v.oy}
                min={0.5}
                max={6.5}
                step={0.1}
                unit=" m"
                onChange={(x) => set('oy', x)}
              />
            </>
          )}
          {v.mode === 'potential' ? (
            <>
              <Slider
                label="k_{rep}"
                name="repulsive gain"
                def="Strength of the push away from obstacles. Too small → collision; too large → the robot cannot squeeze through gaps."
                value={v.krep}
                min={0.1}
                max={5}
                step={0.1}
                unit=""
                onChange={(x) => set('krep', x)}
              />
              <Slider
                label="\rho_0"
                name="influence radius"
                def="Distance from an obstacle surface beyond which it exerts no repulsion."
                value={v.rho0}
                min={0.3}
                max={2.5}
                step={0.1}
                unit=" m"
                onChange={(x) => set('rho0', x)}
              />
            </>
          ) : (
            <Slider
              label="r_{infl}"
              name="robot margin"
              def="Obstacles are inflated by this radius (the robot's size) so the robot can be planned as a point."
              value={v.infl}
              min={0}
              max={0.8}
              step={0.05}
              unit=" m"
              onChange={(x) => set('infl', x)}
            />
          )}
          <Note>
            Switch to the <b>U-trap</b> with the potential field: the robot slides into the cup and stops
            where attraction and repulsion cancel — a <i>local minimum</i>. A* (complete on the grid) goes
            around. The field is fast and reactive; A* is global but needs a map.
          </Note>
        </>
      }
    />
  )
}
