// Offline visibility integration from the same JavaScript panels used in the browser.
// Project triangles from a Fibonacci sphere and integrate cosine-weighted visibility.
import { Worker, workerData, parentPort, isMainThread } from 'node:worker_threads'
import { mkdir, writeFile } from 'node:fs/promises'
import { Matrix3, Vector3 } from 'three'
import { layout } from '../src/builder/occlusion.js'
import { buildCar } from '../src/car.js'
const samples = 192,
  threads = 8,
  res = 2048
function shared(T, n) {
  return new T(new SharedArrayBuffer(n * T.BYTES_PER_ELEMENT))
}
if (isMainThread) {
  const { car } = buildCar()
  const { meshes, size, hash } = layout(car)
  const pos = shared(Float32Array, 3 * size),
    norm = shared(Float32Array, 3 * size)
  const indices = shared(
    Uint32Array,
    meshes.reduce((a, { o }) => a + (o.geometry.index || o.geometry.attributes.position).count, 0)
  )
  let k = 0
  for (const { o, offset } of meshes) {
    const g = o.geometry,
      attr = g.attributes.position,
      matrix = new Matrix3().getNormalMatrix(o.matrixWorld),
      v = new Vector3()
    for (let i = 0; i < attr.count; i++) {
      v.fromBufferAttribute(attr, i)
        .applyMatrix4(o.matrixWorld)
        .toArray(pos, 3 * (offset + i))
      v.fromBufferAttribute(g.attributes.normal, i)
        .applyNormalMatrix(matrix)
        .toArray(norm, 3 * (offset + i))
    }
    const n = (g.index || attr).count
    for (let i = 0; i < n; i++) indices[k++] = offset + (g.index ? g.index.array[i] : i)
  }
  let extent = 0
  for (let i = 0; i < size; i++)
    extent = Math.max(extent, Math.hypot(pos[i * 3], pos[i * 3 + 1] - 0.6, pos[i * 3 + 2]))
  const span = extent * 2.04
  console.time('Visibility')
  const result = await Promise.all(
    Array.from(
      { length: threads },
      (_, id) =>
        new Promise((ok, err) => {
          const worker = new Worker(new URL(import.meta.url), {
            workerData: { id, pos, norm, indices, size, span }
          })
          worker.once('error', err)
          worker.once('message', ok)
        })
    )
  )
  const values = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    let a = 0,
      b = 0
    for (const { front, back } of result) {
      a += front[i]
      b += back[i]
    }
    values[i] = Math.min(1, (Math.max(a, b) * 4) / samples)
  }
  const acc = new Float32Array(size),
    count = new Uint32Array(size)
  for (let pass = 0; pass < 2; pass++) {
    acc.fill(0)
    count.fill(0)
    for (let j = 0; j < indices.length; j += 3) {
      const a = indices[j],
        b = indices[j + 1],
        c = indices[j + 2]
      acc[a] += values[b] + values[c]
      count[a] += 2
      acc[b] += values[c] + values[a]
      count[b] += 2
      acc[c] += values[a] + values[b]
      count[c] += 2
    }
    for (let i = 0; i < size; i++) if (count[i]) values[i] = values[i] * 0.55 + (0.45 * acc[i]) / count[i]
  }
  const out = Buffer.alloc(size + 4)
  out.writeUInt32LE(hash)
  for (let i = 0; i < size; i++) out[4 + i] = Math.round(values[i] * 255)
  await mkdir(new URL('../public/', import.meta.url), { recursive: true })
  await writeFile(new URL('../public/visibility.bin', import.meta.url), out)
  console.timeEnd('Visibility')
  console.log({ size, hash, triangles: indices.length / 3 })
} else {
  const { pos, norm, indices, size, id, span } = workerData
  const x = new Float32Array(size),
    y = new Float32Array(size),
    z = new Float32Array(size)
  const depth = new Float32Array(res * res)
  const front = new Float32Array(size),
    back = new Float32Array(size)
  for (let i = id; i < samples; i += threads) {
    const a = i * 2.3999632297,
      dy = (2 * (i + 0.5)) / samples - 1,
      r = Math.sqrt(1 - dy * dy),
      s = Math.sin(a),
      c = Math.cos(a)
    const dx = r * c,
      dz = r * s
    depth.fill(-Infinity)
    for (let v = 0; v < size; v++) {
      const X = pos[v * 3],
        Y = pos[v * 3 + 1] - 0.6,
        Z = pos[v * 3 + 2]
      x[v] = ((s * X - c * Z) * res) / span + res * 0.5
      y[v] = ((dy * (c * X + s * Z) - r * Y) * res) / span + res * 0.5
      z[v] = dx * X + dy * Y + dz * Z
    }
    for (let j = 0; j < indices.length; j += 3) {
      const l = indices[j],
        b = indices[j + 1],
        h = indices[j + 2]
      const x0 = x[l],
        y0 = y[l],
        x1 = x[b],
        y1 = y[b],
        x2 = x[h],
        y2 = y[h]
      const lo = Math.ceil(Math.min(x0, x1, x2)),
        hi = Math.floor(Math.max(x0, x1, x2))
      if (lo > hi) continue
      const bottom = Math.ceil(Math.min(y0, y1, y2)),
        top = Math.floor(Math.max(y0, y1, y2))
      if (bottom > top) continue
      const ux = x1 - x0,
        uy = y1 - y0,
        vx = x2 - x0,
        vy = y2 - y0,
        inv = 1 / (ux * vy - uy * vx)
      if (!Number.isFinite(inv)) continue
      const z0 = z[l],
        su = z[b] - z0,
        sv = z[h] - z0
      for (let py = bottom; py <= top; py++)
        for (let px = lo; px <= hi; px++) {
          const U = ((px - x0) * vy - (py - y0) * vx) * inv
          if (U < 0 || U > 1) continue
          const V = ((py - y0) * ux - (px - x0) * uy) * inv
          if (V < 0 || U + V > 1) continue
          const value = z0 + su * U + sv * V,
            k = py * res + px
          if (value > depth[k]) depth[k] = value
        }
    }
    for (let j = 0; j < size; j++) {
      const n = dx * norm[3 * j] + dy * norm[3 * j + 1] + dz * norm[3 * j + 2]
      const diff = depth[Math.round(x[j]) + Math.round(y[j]) * res] - z[j]
      const vis = diff * Math.abs(n) < 0.00235 ? 1 : 0.02
      const ground = dy < 0 ? Math.min(1, 0.1 + (pos[j * 3 + 1] * 6.2) / -dy) : 1
      if (n >= 0) front[j] += n * vis * ground
      else back[j] -= n * vis * ground
    }
  }
  parentPort.postMessage({ front, back })
}
