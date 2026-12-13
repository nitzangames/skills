import { PI, TAU, group, patch, lathe, disc, box, ring, extrude, batch, smooth, mix, curve } from './shape.js'
import { satin } from './finishes.js'

// All distances in metres. Build each wheel from the outboard face inwards.
export function wheelSet(car, M, axles, { rim = 0.249, split = 6, bolts = 6, wheelFace } = {}) {
  const hubs = [],
    dark = satin(0x0c0c0d, 0.06, 0.86),
    alloy = satin(0x57575a, 0.88, 0.28)
  for (const axle of axles) {
    const { x, y, track, tire: r, width: w } = axle
    const front = x < 0,
      rotor = ((front ? 0.194 : 0.181) * rim) / 0.249
    const hub = group(car, 'Wheel', [x, y, track * 0.5 + w * 0.5])
    hubs.push(hub)
    const wheel = group(hub, 'Rolling assembly')
    const brake = group(hub, 'Fixed caliper')
    const rr = r - rim
    const r1 = r - 0.017
    const profile = [
      [rim - 0.014, -0.016],
      [rim, -0.009],
      [rim + 0.003, -0.006],
      [rim + 0.006, -0.005],
      [rim + 0.008, -0.006],
      [rim + 0.011, -0.003],
      [rim + rr * 0.5, 0],
      [r1, -0.002],
      [r - 0.011, -0.004],
      [r - 0.005, -0.011],
      [r - 0.001, -0.023],
      [r, -0.036]
    ]
    for (let i = 1; i <= 4; i++) {
      const j = -0.04 - ((w - 0.08) * i) / 5
      profile.push([r, j + 0.006], [r - 0.006, j + 0.003], [r - 0.006, j - 0.003], [r, j - 0.006])
    }
    profile.push(
      [r, -w + 0.038],
      [r - 0.002, -w + 0.022],
      [r - 0.013, -w + 0.006],
      [r - 0.025, -w],
      [rim, -w + 0.006],
      [rim - 0.018, -w + 0.013]
    )
    const tire = lathe(wheel, M.rubber, profile, 152)
    // Limit spline overshoot at the tread shoulder.
    const points = tire.geometry.attributes.position
    for (let i = 0; i < points.count; i++) {
      const a = points.getX(i),
        b = points.getY(i),
        radius = Math.hypot(a, b)
      if (radius > r) points.setXY(i, (r * a) / radius, (r * b) / radius)
    }
    tire.geometry.computeVertexNormals()
    for (const f of [0.23, 0.29, 0.62, 0.67, 0.715]) ring(wheel, dark, rim + f * rr, 0.00072, [0, 0, -0.0016])
    for (let i = 0; i < 76; i++) {
      const angle = (TAU * i) / 76
      for (const [z, k] of [
        [-0.024, -1],
        [-w + 0.024, 1]
      ]) {
        patch(wheel, dark, 5, 1, (u, v) => {
          const a = angle + 0.037 * u ** 1.5 + v * 0.009
          const radius = r + 0.00035 - 0.0013 * (1 - u) ** 5
          return [radius * Math.cos(a), radius * Math.sin(a), z + 0.043 * u * k]
        })
      }
    }
    lathe(wheel, M.rim, [
      [rim + 0.001, -0.014],
      [rim + 0.002, -0.006],
      [rim, -0.002],
      [rim - 0.006, -0.001],
      [rim - 0.009, -0.005],
      [rim - 0.011, -0.011],
      [rim - 0.013, -0.035],
      [rim - 0.015, -w + 0.021],
      [rim - 0.012, -w + 0.009],
      [rim + 0.003, -w + 0.009]
    ])
    ring(wheel, alloy, rim - 0.002, 0.00125, [0, 0, -0.0027])
    const inset = wheelFace ? wheelFace(wheel, M, { front, rim, dark, alloy }) : front ? 0.052 : 0.067
    if (!wheelFace) {
      const spoke = curve(
        [
          [0, 1, 0],
          [0.78, 1, 0],
          [0.99, 0.82, 0],
          [1, -0.77, 0],
          [0.58, -1, 0],
          [-0.73, -1, 0],
          [-1, -0.74, 0],
          [-1, 0.78, 0],
          [-0.75, 1, 0]
        ],
        true
      )
      for (let i = 0; i < split; i++) {
        const arm = group(wheel, 'Spoke')
        arm.rotation.z = (i * TAU) / split
        for (const j of [-1, 1]) {
          patch(arm, M.rim, 38, 24, (u, v) => {
            const [a, b] = spoke(v),
              dist = mix(0.055, rim - 0.007, u)
            const Y = j * (0.009 + 0.044 * u ** 1.52)
            const half = 0.0078 + 0.0095 * (1 - u) ** 3 + 0.003 * u ** 8
            const z = -inset * (1 - smooth(-0.21, 1.11, u)) - 0.015
            return [dist, Y + a * half, z + (0.012 + 0.004 * (1 - u)) * b]
          })
        }
      }
      disc(wheel, M.rim, 0.077, 0.032, [0, 0, -inset - 0.015])
      ring(wheel, M.rim, 0.07, 0.008, [0, 0, -inset - 0.005])
      disc(wheel, M.black, 0.034, 0.012, [0, 0, -inset + 0.005])
      ring(wheel, alloy, 0.032, 0.0016, [0, 0, -inset + 0.011])
      disc(wheel, alloy, 0.028, 0.006, [0, 0, -inset + 0.011])
      for (let i = 0; i < bolts; i++) {
        const a = ((i + 0.5) * TAU) / bolts,
          X = 0.052 * Math.cos(a),
          Y = 0.052 * Math.sin(a)
        disc(wheel, dark, 0.014, 0.004, [X, Y, -inset + 0.002], undefined, 24)
        disc(wheel, M.chrome, 0.009, 0.011, [X, Y, -inset + 0.006], undefined, 6)
        disc(wheel, M.black, 0.0046, 0.0114, [X, Y, -inset + 0.006], undefined, 6)
      }
    }
    const dz = -inset - 0.065
    disc(wheel, M.disc, rotor, 0.025, [0, 0, dz], undefined, 112)
    disc(wheel, alloy, 0.103, 0.044, [0, 0, dz])
    disc(wheel, dark, 0.084, 0.061, [0, 0, dz])
    for (let i = 0; i < 32; i++) {
      const a = (TAU * i) / 32
      for (let k = 0; k < 4; k++) {
        const f = (k + 0.5) / 4,
          b = a + f * 0.14,
          t = mix(0.106, rotor - 0.004, f)
        disc(wheel, dark, 0.0037, 0.0008, [Math.cos(b) * t, Math.sin(b) * t, dz + 0.0125], undefined, 9)
      }
      if (i % 2 === 0)
        disc(
          wheel,
          M.chrome,
          0.0048,
          0.009,
          [0.094 * Math.cos(a), 0.094 * Math.sin(a), dz + 0.021],
          undefined,
          8
        )
    }
    extrude(
      brake,
      M.brake,
      [
        [0.115, -0.107],
        [0.154, -0.127],
        [0.191, -0.086],
        [0.205, -0.027],
        [0.199, 0.049],
        [0.173, 0.107],
        [0.147, 0.12],
        [0.109, 0.09],
        [0.129, 0.036],
        [0.128, -0.047]
      ],
      0.059,
      0.007,
      [0, 0, dz - 0.031]
    )
    for (let j = -1; j <= 1; j++)
      box(brake, M.red, [0.016, 0.042, 0.009], [0.171, j * 0.056, dz + 0.034], 0.004)
    box(brake, M.brake, [0.036, 0.165, 0.015], [0.152, 0, dz + 0.038], 0.006)
    for (let j = -1; j <= 1; j += 2)
      disc(brake, alloy, 0.005, 0.004, [0.163, 0.087 * j, dz + 0.035], undefined, 10)
    brake.scale.set(rim / 0.249, rim / 0.249, 1)
    batch(wheel)
    batch(brake)
    // Resting pose. Leave the hub and brakes round and compress only the contact patch.
    for (const o of wheel.children) {
      if (o.material !== dark && o.material !== M.rubber) continue
      const p = o.geometry.attributes.position
      for (let i = 0; i < p.count; i++) {
        if (p.getY(i) < -y) p.setY(i, -y)
      }
      o.geometry.computeVertexNormals()
    }
    const other = hub.clone()
    other.position.z *= -1
    other.scale.z = -1
    car.add(other)
    hubs.push(other)
  }
  return hubs
}
