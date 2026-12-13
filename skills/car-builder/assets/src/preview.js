import { ACESFilmicToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildCar, axles } from './car.js'
import { applyOcclusion } from './builder/occlusion.js'
import { carLODs } from './builder/lods.js'
import { createStudio } from './studio.js'
import { mountLODReview } from './lod-review.js'

async function bytes(path) {
  const response = await fetch('./public/' + path, { cache: 'no-store' })
  if (!response.ok) throw Error('Missing ' + path)
  return response.arrayBuffer()
}

const { car, M } = buildCar()
const [visibility, race, distant] = await Promise.all(
  ['visibility.bin', 'car.lod1.bin', 'car.lod2.bin'].map(bytes)
)
if (!applyOcclusion(car, visibility)) throw Error('Stale visibility')
const lods = carLODs(car, M)
lods.install(1, race)
lods.install(2, distant)

const canvas = document.querySelector('canvas')
const renderer = new WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
renderer.toneMapping = ACESFilmicToneMapping
const scene = new Scene()
const studio = createStudio(renderer, scene, axles)
scene.add(car)
const camera = new PerspectiveCamera(30, 1, 0.05, 80)
const controls = new OrbitControls(camera, canvas)
controls.target.set(0, 0.58, 0)
camera.position.set(-5.4, 2.15, 6.25)
controls.maxPolarAngle = Math.PI * 0.495
controls.minDistance = 1.5
controls.maxDistance = 24
controls.update()
function resize() {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
  studio.resize()
  camera.aspect = canvas.clientWidth / canvas.clientHeight
  camera.fov = 360 / Math.PI * Math.atan(0.32 / Math.min(1.35, camera.aspect))
  camera.updateProjectionMatrix()
}
resize()
const review = mountLODReview(canvas, lods, () => renderer.render(scene, camera), 0)
controls.addEventListener('change', review.draw)
window.addEventListener('resize', () => {
  resize()
  review.draw()
})
document.getElementById('status').hidden = true
