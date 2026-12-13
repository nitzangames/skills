import * as T from 'three'

// Compact cached light values only. Reject stale bakes when topology or coordinates change.
export function layout(car) {
  const meshes = []
  let size = 0,
    hash = 0x811c9dc5
  car.updateMatrixWorld(true)
  car.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return
    const attr = o.geometry.attributes.position
    meshes.push({ o, offset: size })
    size += attr.count
    for (const v of attr.array) hash = Math.imul(hash ^ Math.round(v * 1e5), 16777619)
    if (o.geometry.index) for (const v of o.geometry.index.array) hash = Math.imul(hash ^ v, 16777619)
    for (const v of o.matrixWorld.elements) hash = Math.imul(hash ^ Math.round(v * 1e5), 16777619)
  })
  return { meshes, size, hash: hash >>> 0 }
}
export function applyOcclusion(car, buffer) {
  const { meshes, size, hash } = layout(car)
  if (buffer.byteLength !== size + 4 || new DataView(buffer).getUint32(0, true) !== hash) return false
  const processed = new Set()
  for (const { o, offset } of meshes) {
    const mat = o.material,
      g = o.geometry
    if (!g.hasAttribute('cavity'))
      g.setAttribute(
        'cavity',
        new T.BufferAttribute(new Uint8Array(buffer, 4 + offset, g.attributes.position.count), 1, true)
      )
    if (processed.has(mat)) continue
    processed.add(mat)
    const compile = mat.onBeforeCompile
    const key = mat.customProgramCacheKey()
    mat.customProgramCacheKey = () => key + '-occlusion'
    mat.onBeforeCompile = (shader, renderer) => {
      compile.call(mat, shader, renderer)
      shader.vertexShader =
        'attribute float cavity; varying float vCavity;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCavity=cavity;')
      shader.fragmentShader =
        'varying float vCavity;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        outgoingLight*=mix(.156,1.,pow(vCavity,1.12));
        #include <opaque_fragment>`
        )
    }
    mat.needsUpdate = true
  }
  return true
}
