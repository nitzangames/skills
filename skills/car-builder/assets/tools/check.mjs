import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { buildCar } from '../src/car.js'
import { applyOcclusion } from '../src/builder/occlusion.js'
import { carLODs } from '../src/builder/lods.js'

async function bytes(name) {
  const data = await readFile(new URL('../public/' + name, import.meta.url))
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
}
const { car, M } = buildCar()
assert(applyOcclusion(car, await bytes('visibility.bin')), 'Stale lighting. Run npm run bake.')
const originals = new Map()
car.traverse(o => {
  if (o.isMesh) originals.set(o, o.geometry)
})
const lods = carLODs(car, M)
for (const level of [1, 2]) lods.install(level, await bytes('car.lod' + level + '.bin'))
const [master, race, distant] = lods.triangles
assert(master > race && race > distant && distant > 0)
for (const level of [0, 1, 2, 1, 0]) {
  lods.use(level)
  let triangles = 0
  for (const [mesh, original] of originals) {
    const g = mesh.geometry
    if (level === 0) assert.equal(g, original)
    const { position, normal, cavity } = g.attributes
    assert(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite))
    if (!mesh.material.transparent) assert(cavity.normalized && cavity.count === position.count)
    if (g.index) assert(g.index.array.every(i => i < position.count))
    triangles += (g.index ?? position).count / 3
  }
  assert.equal(triangles, lods.triangles[level])
}
lods.dispose()
console.log('Verified master, race and distant meshes:', master, race, distant)
