// An original coupe study for testing the tools. Units are metres, nose at -X.
import { Group } from 'three'
import { box, mix, patch, spline, tube, PI } from './builder/shape.js'
import { sections } from './builder/sections.js'
import { finishes, gloss } from './builder/finishes.js'
import { wheelSet } from './builder/wheels.js'
import { makeBadge, marques } from './builder/marques.js'

export const axles = [
  { x: -1.24, y: 0.31, track: 1.54, width: 0.225, tire: 0.315, arch: 0.36 },
  { x: 1.24, y: 0.31, track: 1.56, width: 0.225, tire: 0.315, arch: 0.36 }
]

const rails = {
  halfWidth: [[-2.08, 0.765], [-1.7, 0.87], [-1.24, 0.91], [0, 0.862], [1.24, 0.92], [2.16, 0.84]],
  center: [[-2.08, 0.54], [-1.6, 0.68], [-0.6, 0.795], [1.4, 0.83], [2.16, 0.82]],
  shoulder: [[-2.08, 0.56], [-1.23, 0.8], [-0.2, 0.784], [1.24, 0.87], [2.16, 0.83]],
  belt: [[-2.08, 0.45], [-1.24, 0.709], [0, 0.706], [1.24, 0.763], [2.16, 0.722]],
  base: [[-2.08, 0.19], [-1.24, 0.14], [1.24, 0.14], [2.16, 0.225]]
}
const body = sections({ axles, rails, nose: { depth: 0, fade: -1.5 }, tail: { depth: 0, fade: 1.6 } })
const { start, end, upper, lower, lip, archDistance, base, belt } = body

function shell(car, M) {
  // Sample the top across both sides to keep normals smooth along the center.
  function deck(x, s) {
    const p = lip(upper(x, Math.abs(s)))
    p[2] *= Math.sign(s)
    return p
  }
  patch(car, M.paint, 150, 80, (u, v) =>
    deck(mix(start, end, u), Math.sin(PI * (v - 0.5))), archDistance, true)
  for (const side of [-1, 1]) {
    const mirror = ([x, y, z]) => [x, y, z * side]
    patch(car, M.paint, 200, 48, (u, v) => {
      const x = mix(start, end, u)
      return mirror(lip(lower(x, mix(base(x), belt(x), v))))
    }, archDistance, side < 0)
    for (const a of axles) {
      // Carry a return behind the cut edge to hide the back of the fender.
      patch(car, M.shadow, 96, 3, (u, v) => {
        const angle = PI * u
        const x = a.x + a.arch * Math.cos(angle), y = a.y + a.arch * Math.sin(angle)
        return mirror([x, y, lip(lower(x, y))[2] - v * 0.35])
      })
    }
    box(car, M.carbon, [1.7, 0.061, 0.105], [0, 0.153, side * 0.794], 0.022)
    box(car, M.chrome, [0.14, 0.023, 0.014], [0.75, 0.673, side * (body.halfWidth(0.75) - 0.001)], 0.006)
  }
  // End panels share both their upper edge with the deck and their corners with the sides.
  for (const x of [start, end]) {
    patch(car, M.paint, 80, 24, (u, v) => {
      const s = Math.sin(PI * (u - 0.5)), top = deck(x, s)
      const y = mix(base(x), top[1], v)
      return [x, y, top[2] + s * (lower(x, y)[2] - body.halfWidth(x))]
    }, undefined, x === end)
  }
  box(car, M.shadow, [4.12, 0.16, 1.29], [0.04, 0.32, 0], 0.05)
  box(car, M.carbon, [0.16, 0.046, 1.53], [-2.032, 0.19, 0], 0.018)
  box(car, M.gap, [0.034, 0.154, 1.27], [-2.075, 0.334, 0], 0.016)
  for (const y of [0.29, 0.33, 0.37]) box(car, M.black, [0.026, 0.012, 1.18], [-2.088, y, 0])
  for (const side of [-1, 1]) {
    box(car, M.black, [0.055, 0.104, 0.48], [-2.066, 0.482, side * 0.435], 0.025)
    for (const y of [0.467, 0.499]) box(car, M.led, [0.012, 0.013, 0.41], [-2.095, y, side * 0.435], 0.006)
  }
  box(car, M.black, [0.04, 0.142, 1.55], [2.15, 0.66, 0], 0.018)
  box(car, M.tail, [0.019, 0.032, 1.47], [2.17, 0.67, 0], 0.009)
  const badge = makeBadge(marques.avelune, M.chrome, M.rim, 0.095)
  badge.rotation.y = -PI / 2
  badge.position.set(start - 0.001, 0.477, 0)
  car.add(badge)
}

function canopy(car, M) {
  // Opaque smoked glazing for the study. Cut open the deck for a visible cabin.
  const tint = gloss(0x101b28, 0.42, 0.135, 0.8, 0.07)
  const height = spline([[0, 0.778], [0.33, 1.208], [0.53, 1.28], [0.65, 1.248], [1, 0.81]])
  const width = spline([[0, 0.727], [0.42, 0.583], [0.62, 0.589], [1, 0.71]])
  function roof(t, s) {
    return [mix(-0.826, 1.75, t), height(t) - 0.045 * s * s, width(t) * s]
  }
  for (const [a, b, material] of [[0, 0.337, tint], [0.337, 0.652, M.paint], [0.652, 1, tint]]) {
    patch(car, material, 36, 40, (u, v) => roof(mix(a, b, u), 2 * v - 1), undefined, true)
  }
  for (const side of [-1, 1]) {
    function windowPoint(t, v) {
      const [x, y, z] = roof(t, side)
      return [x, mix(0.727, y, v), mix(0.766 * side, z, v)]
    }
    patch(car, tint, 104, 16, windowPoint, undefined, side < 0)
    tube(car, M.paint, t => roof(t, side), 0.018)
    for (const t of [0.337, 0.652]) tube(car, M.black, v => windowPoint(t, v), 0.013)
  }
}

export function buildCar() {
  const car = new Group(), M = finishes()
  M.paint.color.setHex(0x287d92)
  shell(car, M)
  canopy(car, M)
  const hubs = wheelSet(car, M, axles, { rim: 0.226, split: 5, bolts: 5 })
  return { car, M, hubs }
}
