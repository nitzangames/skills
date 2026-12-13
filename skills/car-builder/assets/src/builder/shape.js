import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const PI = Math.PI,
  TAU = 2 * PI,
  V = (...a) => new T.Vector3(...a),
  clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(x, h))
export const mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    let t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
export const gauss = (x, w) => Math.exp(-(x * x) / (w * w))
export const lerp3 = (a, b, t) => a.map((x, i) => mix(x, b[i], t))
export const add = (a, b) => a.map((v, i) => v + b[i])
export function spline(knots) {
  // Cubic Hermite through nonuniform stations. Optional third values pin tangents.
  const m = knots.map(([x, y, s], i) => {
    if (s != null) return s
    const [x0, y0] = knots[Math.max(0, i - 1)],
      [x1, y1] = knots[Math.min(i + 1, knots.length - 1)]
    const a = (y - y0) / (x - x0),
      b = (y1 - y) / (x1 - x)
    return i === 0 ? b : i === knots.length - 1 ? a : a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  return (x) => {
    let i = 0
    while (i < knots.length - 2 && knots[i + 1][0] < x) i++
    const [a, y] = knots[i],
      [b, z] = knots[i + 1],
      t = clamp((x - a) / (b - a))
    return mix(y, z, t * t * (3 - 2 * t)) + (b - a) * t * (1 - t) * ((1 - t) * m[i] - t * m[i + 1])
  }
}
export function curve(points, closed = false) {
  const path = new T.CatmullRomCurve3(
    points.map((p) => V(...p)),
    closed
  )
  return (t) => path.getPoint(clamp(t)).toArray()
}
export function group(root, name, pos = [0, 0, 0]) {
  const g = new T.Group()
  g.name = name
  g.position.set(...pos)
  root.add(g)
  return g
}
export function mesh(root, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new T.Mesh(geo, mat)
  m.position.set(...pos)
  m.rotation.set(...rot)
  root.add(m)
  return m
}
// Sample and trim a parametric patch. Share edge intersections to preserve smooth normals.
export function patch(root, mat, n, m, fn, trim, reverse = false) {
  const verts = [],
    uv = [],
    idx = [],
    ds = [],
    crossings = new Map()
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        v = j / m,
        p = fn(u, v)
      verts.push(...p)
      uv.push(u, v)
      if (trim) ds.push(trim(p, u, v))
    }
  function edge(a, b) {
    const key = Math.min(a, b) * (n + 1) * (m + 1) + Math.max(a, b)
    if (crossings.has(key)) return crossings.get(key)
    const k = verts.length / 3,
      t = ds[a] / (ds[a] - ds[b])
    for (let i = 0; i < 3; i++) verts.push(mix(verts[3 * a + i], verts[3 * b + i], t))
    for (let i = 0; i < 2; i++) uv.push(mix(uv[2 * a + i], uv[2 * b + i], t))
    crossings.set(key, k)
    return k
  }
  function tri(a, b, c) {
    if (!trim || (ds[a] >= 0 && ds[b] >= 0 && ds[c] >= 0)) {
      idx.push(a, b, c)
      return
    }
    if (ds[a] < 0 && ds[b] < 0 && ds[c] < 0) return
    const poly = []
    for (const [i, j] of [
      [a, b],
      [b, c],
      [c, a]
    ]) {
      if (ds[i] >= 0) poly.push(i)
      if (ds[i] >= 0 !== ds[j] >= 0) poly.push(edge(i, j))
    }
    for (let i = 2; i < poly.length; i++) idx.push(poly[0], poly[i - 1], poly[i])
  }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1
      tri(a, a + 1, b)
      tri(b, a + 1, b + 1)
    }
  if (reverse) idx.reverse()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return mesh(root, g, mat)
}
export const ribbon = (root, mat, n, path1, path2) =>
  patch(root, mat, n, 1, (u, v) => (v ? path2(u) : path1(u)))
export function tube(root, mat, points, radius = 0.002, closed = false, n = 64, sides = 8) {
  const pts =
    typeof points === 'function'
      ? Array.from({ length: n + (closed ? 0 : 1) }, (_, i) => points(i / n))
      : points
  return mesh(
    root,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        pts.map((p) => V(...p)),
        closed
      ),
      n,
      radius,
      sides,
      closed
    ),
    mat
  )
}
export function box(root, mat, dims, pos, r = 0.001, rot) {
  return mesh(root, r ? new RoundedBoxGeometry(...dims, 3, r) : new T.BoxGeometry(...dims), mat, pos, rot)
}
export function oval(root, mat, dims, pos, rot) {
  const o = mesh(root, new T.SphereGeometry(1, 44, 24), mat, pos, rot)
  o.scale.set(...dims)
  return o
}
export function disc(root, mat, r, h, pos, rot = [PI / 2, 0, 0], n = 64) {
  return mesh(root, new T.CylinderGeometry(r, r, h, n), mat, pos, rot)
}
export function ring(root, mat, r, d, pos, rot) {
  return mesh(root, new T.TorusGeometry(r, d, 10, 96), mat, pos, rot)
}
export function lathe(root, mat, profile, n = 128) {
  // [radius, axial offset] around local +Z
  const path = curve(profile.map(([r, h]) => [r, h, 0]))
  return patch(root, mat, n, profile.length * 3, (u, v) => {
    const [r, z] = path(v)
    return [r * Math.cos(TAU * u), r * Math.sin(TAU * u), z]
  })
}
export function extrude(root, mat, points, h, bevel = 0.001, pos, rot) {
  const shape = new T.Shape(points.map((p) => new T.Vector2(...p)))
  return mesh(
    root,
    new T.ExtrudeGeometry(shape, {
      depth: h,
      bevelSegments: 3,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelEnabled: !!bevel
    }),
    mat,
    pos,
    rot
  )
}
// Merge static parts in the component frame, preserving the parent for later motion.
export function batch(root) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    buckets = new Map()
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return
    const list = buckets.get(o.material) || []
    list.push(o)
    buckets.set(o.material, list)
  })
  for (const [mat, list] of buckets) {
    if (list.length < 2) continue
    const geos = list.map((o) => {
      const g = o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      o.removeFromParent()
      return g
    })
    mesh(root, mergeGeometries(geos), mat)
    geos.forEach((g) => g.dispose())
  }
}
