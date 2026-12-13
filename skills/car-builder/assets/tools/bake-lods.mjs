// Run in a project using ES modules and Three.js. meshoptimizer is a build dependency only.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { dirname } from 'node:path'
import { MeshoptSimplifier as meshopt } from 'meshoptimizer'
import { carLayout, carLODs, magic } from '../src/builder/lods.js'

// Fraction of original triangles, max relative error, whether to lock borders.
// Reviewed race and distant starting values. Tune for this model at the intended screen size.
const settings = {
  skin: { 1: [0.325, 0.028, true], 2: [0.085, 0.028, false] },
  trim: { 1: [0.089, 0.028, false], 2: [0.025, 0.095, false] }
}

function reduce({ source: g, policy, count }, level) {
  if (policy === 'keep' || count < 75) return
  const [ratio, error, lock] = settings[policy][level]
  const { position: p, normal: n, cavity: ao } = g.attributes
  const source = g.index ? new Uint32Array(g.index.array) : Uint32Array.from({ length: p.count }, (_, i) => i)
  if (
    count % 3 ||
    source.some((i) => i >= p.count) ||
    !p.array.every(Number.isFinite) ||
    !n.array.every(Number.isFinite)
  )
    throw Error('Invalid master geometry')
  const attrs = new Float32Array(p.count * 4)
  for (let i = 0; i < p.count; i++) {
    attrs[4 * i] = n.getX(i)
    attrs[4 * i + 1] = n.getY(i)
    attrs[4 * i + 2] = n.getZ(i)
    attrs[4 * i + 3] = ao ? ao.getX(i) : 1
  }
  const [indices] = meshopt.simplifyWithAttributes(
    source,
    p.array,
    3,
    attrs,
    4,
    [0.065, 0.065, 0.065, 0.012],
    null,
    Math.max(54, Math.floor((count / 3) * ratio) * 3),
    error,
    [lock ? 'LockBorder' : 'Permissive', 'RegularizeLight']
  )
  if (indices.length && indices.length < count) return indices
}

const [file, name, prefix, visibility] = process.argv.slice(2)
if (!prefix)
  throw Error('Usage: node tools/bake-lods.mjs src/car.js buildCar public/car [public/visibility.bin]')
await meshopt.ready
const create = (await import(pathToFileURL(file).href))[name]
if (typeof create !== 'function') throw Error('Missing car constructor ' + name)
const { car, M } = await create()
if (visibility) {
  const { applyOcclusion } = await import('../src/builder/occlusion.js')
  const b = await readFile(visibility)
  if (!applyOcclusion(car, b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)))
    throw Error('Stale visibility. Bake lighting before LODs.')
}
const { parts, hash } = carLayout(car, M)
const lods = carLODs(car, M)
const output = []
for (const level of [1, 2]) {
  const blocks = [Uint32Array.of(magic, level, hash, parts.length)]
  for (const part of parts) {
    const indices = reduce(part, level)
    blocks.push(Uint32Array.of(indices?.length ?? 0))
    if (indices) blocks.push(indices)
  }
  const data = Buffer.concat(blocks.map((b) => Buffer.from(b.buffer, b.byteOffset, b.byteLength)))
  lods.install(level, data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
  output.push([prefix + '.lod' + level + '.bin', data])
}
const stats = []
for (const level of [0, 1, 2]) {
  lods.use(level)
  const geometries = new Set(parts.map((p) => p.meshes[0].geometry))
  let bytes = 0
  for (const g of geometries) {
    for (const a of [...Object.values(g.attributes), g.index]) {
      if (a) bytes += (a.isInterleavedBufferAttribute ? a.data : a).array.byteLength
    }
  }
  stats.push({
    level,
    triangles: lods.triangles[level],
    geometryBytes: bytes,
    changed: parts.filter((p) => p.source !== p.meshes[0].geometry).length,
    unique: parts.length
  })
}
lods.dispose()
await mkdir(dirname(prefix), { recursive: true })
for (const [path, data] of output) await writeFile(path, data)
console.table(stats)
