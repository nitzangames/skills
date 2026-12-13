import { clamp, gauss, mix, smooth, spline } from './shape.js'

// Five longitudinal rails define a half body. Add model-specific shaping to the
// returned points before trimming the patches. Coordinates are in metres.
export function sections({ axles, rails, nose, tail }) {
  const { halfWidth, center, shoulder, belt, base } = Object.fromEntries(
    Object.entries(rails).map(([name, stations]) => [name, spline(stations)])
  )
  const start = rails.halfWidth[0][0],
    end = rails.halfWidth.at(-1)[0]
  function longitudinal(x, t) {
    const round = Math.sqrt(Math.max(0, 1 - t * t))
    return (
      x - nose.depth * smooth(nose.fade, start, x) * round + tail.depth * smooth(tail.fade, end, x) * round
    )
  }
  function upper(x, t) {
    const f = shoulder(x),
      c = center(x),
      k = Math.sqrt(Math.max(0, 1 - t * t))
    const y = mix(c, f, smooth(0.23, 0.842, t)) - (f - belt(x)) * Math.pow(1 - k, 3.78)
    return [longitudinal(x, t), y, halfWidth(x) * t]
  }
  function lower(x, y) {
    const t = clamp((belt(x) - y) / (belt(x) - base(x)))
    return [x, y, halfWidth(x) - 0.035 * t * t - 0.03 * smooth(0.84, 1, t)]
  }
  function archDistance([x, y]) {
    return Math.min(...axles.map((a) => Math.hypot(x - a.x, Math.max(0, y - a.y)) - a.arch))
  }
  function lip(p) {
    const d = archDistance(p)
    p[2] += 0.009 * gauss(d - 0.01, 0.033) - 0.004 * smooth(0.008, 0, d)
    return p
  }
  return { start, end, upper, lower, archDistance, lip, longitudinal, halfWidth, belt, base }
}
export function invert(lo, hi, val, fn) {
  for (let i = 0; i < 17; i++) {
    const m = (lo + hi) / 2
    if (fn(m) < val) lo = m
    else hi = m
  }
  return (lo + hi) * 0.5
}
