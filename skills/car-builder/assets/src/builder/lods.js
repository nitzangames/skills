// Offline files contain indices into the matching master mesh, never a second body.
// Compact each unique geometry once. Keep transforms, materials and pivots live.
import { BufferGeometry, BufferAttribute } from 'three'

export const magic = 0x31444f4c // LOD1 file format
const policies = ['trim', 'skin', 'keep']

function policy(o, M) {
  const g = o.geometry
  const attrs = Object.values(g.attributes)
  if (
    Array.isArray(o.material) ||
    o.isInstancedMesh ||
    o.isSkinnedMesh ||
    o.isBatchedMesh ||
    Object.keys(g.morphAttributes).length ||
    g.drawRange.start ||
    g.drawRange.count !== Infinity ||
    attrs.some(
      (a) =>
        a.isInterleavedBufferAttribute ||
        a.isInstancedBufferAttribute ||
        a.isFloat16BufferAttribute ||
        !a.array ||
        a.count !== g.attributes.position.count
    ) ||
    !['position', 'normal'].every(
      (k) => g.attributes[k]?.array instanceof Float32Array && g.attributes[k].itemSize === 3
    )
  )
    return 2

  const explicit = o.userData.lodPolicy ?? o.material.userData.lodPolicy
  if (explicit != null) {
    if (!policies.includes(explicit)) throw Error('Unknown lodPolicy ' + explicit)
    return policies.indexOf(explicit)
  }
  return Number(o.material.transparent || o.material === M.paint || o.material === M.stripe)
}

export function carLayout(car, M = {}) {
  const byGeometry = new Map()
  car.traverse((o) => {
    if (!o.isMesh) return
    const g = o.geometry
    if (!g.attributes.position) throw Error('Missing positions on ' + o.name)
    if (!byGeometry.has(g)) byGeometry.set(g, { source: g, meshes: [], rank: 0 })
    const record = byGeometry.get(g)
    record.meshes.push(o)
    record.rank = Math.max(record.rank, policy(o, M))
  })
  const parts = [...byGeometry.values()]
  // Match quantization in the visibility bake. Hash glass as well as opaque surfaces.
  let hash = 0x811c9dc5
  const add = (x) => {
    hash = Math.imul(hash ^ x, 16777619)
  }
  for (const part of parts) {
    const g = part.source,
      p = g.attributes.position
    part.policy = policies[part.rank]
    part.count = g.index?.count ?? p.count
    add(part.rank)
    add(part.meshes.length)
    add(p.count)
    add(g.index?.count ?? 0)
    for (let i = 0; i < p.count; i++) {
      add(Math.round(p.getX(i) * 1e5))
      add(Math.round(p.getY(i) * 1e5))
      add(Math.round(p.getZ(i) * 1e5))
    }
    if (g.index) for (const index of g.index.array) add(index)
  }
  return { parts, hash: hash >>> 0 }
}

function compact(source, indices) {
  const remap = new Int32Array(source.attributes.position.count).fill(-1)
  const old = []
  const index = new Uint32Array(indices.length)
  for (let j = 0; j < indices.length; j++) {
    const v = indices[j]
    if (v >= remap.length) throw Error('Out-of-range LOD index')
    if (remap[v] === -1) {
      remap[v] = old.length
      old.push(v)
    }
    index[j] = remap[v]
  }
  const g = new BufferGeometry()
  for (const [name, a] of Object.entries(source.attributes)) {
    const n = a.itemSize,
      data = new a.array.constructor(old.length * n)
    for (let i = 0; i < old.length; i++) for (let k = 0; k < n; k++) data[i * n + k] = a.array[old[i] * n + k]
    const attr = new BufferAttribute(data, n, a.normalized)
    attr.gpuType = a.gpuType
    g.setAttribute(name, attr)
  }
  g.setIndex(new BufferAttribute(old.length >= 65535 ? index : new Uint16Array(index), 1))
  return g
}

// Call in the original build pose, after applying visibility, before detaching hubs.
// use() reuses the captured mesh references. The caller owns the full-detail geometry.
export function carLODs(car, M) {
  const { parts, hash } = carLayout(car, M)
  const levels = [parts.map((p) => p.source)]
  const total = (level) =>
    level.reduce(
      (sum, g, i) => sum + ((g.index ?? g.attributes.position).count * parts[i].meshes.length) / 3,
      0
    )
  const triangles = [total(levels[0])]
  let current = 0
  function install(level, buffer) {
    if (![1, 2].includes(level) || levels[level]) throw Error('Invalid or duplicate car LOD ' + level)
    const src = new Uint32Array(buffer)
    if (src[0] !== magic || src[1] !== level || src[2] !== hash || src[3] !== parts.length)
      throw Error('Wrong or stale car LOD ' + level + '. Rebuild from this master.')
    let cursor = 4
    const variant = parts.map(({ source, policy, count }) => {
      const n = src[cursor++]
      if (n === 0) return source
      if (!n || n % 3 || n >= count || cursor + n > src.length || policy === 'keep')
        throw Error('Invalid car LOD section')
      const indices = src.subarray(cursor, cursor + n)
      cursor += n
      return compact(source, indices)
    })
    if (cursor !== src.length) throw Error('Unexpected trailing LOD data')
    const t = total(variant)
    if (!(t > (triangles[level + 1] ?? 0) && t < (triangles[level - 1] ?? triangles[0])))
      throw Error('Expected strictly decreasing triangle counts')
    levels[level] = variant
    triangles[level] = t
  }
  function use(level) {
    if (!Number.isInteger(level) || !levels[level]) throw Error('Unavailable car LOD ' + level)
    if (current === level) return
    for (let i = 0; i < parts.length; i++) {
      const meshes = parts[i].meshes
      for (let j = 0; j < meshes.length; j++) meshes[j].geometry = levels[level][i]
    }
    current = level
  }
  function dispose() {
    use(0)
    for (const variant of levels.slice(1))
      variant?.forEach((g, i) => {
        if (g !== parts[i].source) g.dispose()
      })
    levels.length = triangles.length = 1
  }
  return {
    install,
    use,
    dispose,
    triangles,
    get current() {
      return current
    }
  }
}
