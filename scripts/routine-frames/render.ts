import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import modelUrl from '@anima-labs/design/models/atmen-anatomy.glb?url'
import { FACE_MOVES, FACE_PALETTES, faceActivation, faceMuscleMaterial, faceMuscleRig, guideArrows, guideHands, makeStripeMaterials, muscleHead, STRIPE_PALETTES } from '@anima-labs/design/figure'
import { EXERCISES } from './exercises'

/**
 * Stills of the shared figure for the portal's routine player (scratch tool, not part of Fayo).
 * ?shot=<id>&k=<0..1>&w=&h= renders one frame and sets window.done.
 */
const params = new URLSearchParams(location.search)
const W = Number(params.get('w') ?? 720)
const H = Number(params.get('h') ?? 960)
const shot = params.get('shot') ?? 'bust'
const K = Number(params.get('k') ?? 1)
const BG = 0x0b0f16
const AMBER = { light: '#fcd38d', light2: '#ffbf8a' }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(W, H)
renderer.autoClear = false
renderer.setClearColor(BG, 1)
document.body.appendChild(renderer.domElement)
const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(28, W / H, 0.01, 10)
const activation = faceActivation()

const loader = new GLTFLoader()
loader.setMeshoptDecoder(MeshoptDecoder)
const model = (await loader.loadAsync(modelUrl)).scene
model.updateMatrixWorld(true)
const skins: THREE.Mesh[] = []
const faces: THREE.Mesh[] = []
const depths: THREE.Mesh[] = []
const rigged: THREE.Mesh[] = []
model.traverse((o) => {
  const mesh = o as THREE.Mesh
  if (!mesh.isMesh) return
  if (!['Head', 'Body_Shell', 'Arms'].includes(mesh.name)) {
    mesh.visible = false
    return
  }
  if (mesh.name === 'Head') {
    mesh.geometry = muscleHead(mesh)
    mesh.updateMorphTargets()
    rigged.push(mesh)
  }
  ;(mesh.name === 'Arms' ? skins : faces).push(mesh)
  mesh.renderOrder = 0.2
  const depth = mesh.clone(false)
  depth.renderOrder = 0.1
  depths.push(depth)
  if (mesh.name === 'Head') rigged.push(depth)
})
depths.forEach((d) => model.add(d))
scene.add(model)
const rig = faceMuscleRig(activation, rigged, 1.3)

const tono = !EXERCISES.some((e) => shot.startsWith(e.id))
const palette = { ...FACE_PALETTES.dark, bodyBase: '#0b0f16', ...(tono ? AMBER : {}) }
const face = faceMuscleMaterial({ palette, dark: true, activation })
const stripes = makeStripeMaterials({ ...STRIPE_PALETTES.dark, bodyBase: '#0b0f16' }, true, { value: 99 }, undefined, undefined, undefined, undefined, { softRim: true })
faces.forEach((m) => (m.material = face))
skins.forEach((m) => (m.material = stripes.skin))
depths.forEach((m) => (m.material = stripes.skinDepth))

type V3 = readonly [number, number, number]
/** Flat arrows facing the camera along any quadratic arc (from, via, to): the guide arrows' look, for the body. */
function flatArrows(list: { from: V3; via: V3; to: V3 }[], color: string, color2: string, half = 0.0042, opacity = 1) {
  const tipHalf = half * 2.6
  const tipLength = half * 6
  const material = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uColor2: { value: new THREE.Color(color2) }, uOpacity: { value: opacity }, uTime: { value: 0.35 } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `attribute float along; attribute float across; varying float vAlong; varying float vAcross;
      void main() { vAlong = along; vAcross = across; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uColor; uniform vec3 uColor2; uniform float uOpacity; uniform float uTime; varying float vAlong; varying float vAcross;
      void main() {
        float body = smoothstep(0.0, 0.35, vAlong);
        float edge = 1.0 - smoothstep(0.72, 1.0, abs(vAcross));
        float pulse = exp(-pow((fract(vAlong * 0.8 - uTime * 0.7) - 0.5) * 6.0, 2.0));
        vec3 col = mix(uColor2, uColor, smoothstep(0.0, 1.0, vAlong));
        col = mix(col, vec3(1.0), 0.25 * pulse + 0.15 * (1.0 - abs(vAcross)));
        float a = uOpacity * mix(0.35, 1.0, body) * edge * (0.8 + 0.4 * pulse);
        gl_FragColor = vec4(col * a, 1.0);
      }`,
  })
  const group = new THREE.Group()
  const SH = 40
  const TP = 12
  const rows = SH + TP + 1
  const index: number[] = []
  for (let i = 0; i < rows - 1; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
  const z = new THREE.Vector3(0, 0, 1)
  for (const a of list) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a.from), new THREE.Vector3(...a.via), new THREE.Vector3(...a.to))
    const length = curve.getLength()
    const pos = new Float32Array(rows * 6)
    const along = new Float32Array(rows * 2)
    const across = new Float32Array(rows * 2)
    const p = new THREE.Vector3()
    const t = new THREE.Vector3()
    const s = new THREE.Vector3()
    const tipU = Math.min(tipLength / length, 0.5)
    const base = 1 - tipU
    const row = (i: number, u: number, w: number) => {
      curve.getPoint(u, p)
      curve.getTangent(u, t)
      s.crossVectors(t, z).normalize()
      pos.set([p.x - s.x * w, p.y - s.y * w, p.z - s.z * w, p.x + s.x * w, p.y + s.y * w, p.z + s.z * w], 6 * i)
      along.set([u, u], 2 * i)
      across.set([-1, 1], 2 * i)
    }
    for (let i = 0; i < SH; i++) {
      const u = (base * i) / (SH - 1)
      row(i, u, half * (0.55 + 0.45 * Math.min(1, u / 0.4)))
    }
    for (let j = 0; j <= TP; j++) row(SH + j, base + tipU * (j / TP), tipHalf * (1 - j / TP))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('along', new THREE.BufferAttribute(along, 1))
    g.setAttribute('across', new THREE.BufferAttribute(across, 1))
    g.setIndex(index)
    const mesh = new THREE.Mesh(g, material)
    mesh.renderOrder = 10
    mesh.frustumCulled = false
    group.add(mesh)
  }
  return group
}

/** A soft light on the body where a muscle is stretched (the body has no muscle map below the neck). */
function glow(at: V3, size: [number, number], color: string, strength = 1, rotate = 0) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(color).multiplyScalar(strength), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, rotation: rotate })
  const s = new THREE.Sprite(m)
  s.position.set(...at)
  s.scale.set(size[0], size[1], 1)
  s.renderOrder = 9
  return s
}

function frame(cy: number, vh: number) {
  const half = THREE.MathUtils.degToRad(camera.fov / 2)
  const dist = vh / 2 / Math.tan(half)
  camera.position.set(0, cy + vh * 0.06, 0.01 + dist)
  camera.lookAt(0, cy, 0.01)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

for (const id of FACE_MOVES) rig.set(id, 0)
const ex = EXERCISES.find((e) => shot.startsWith(e.id))
if (ex) {
  const rest = ex.steps[ex.steps.length - 1].muscles
  const active = ex.steps[1].muscles
  const muscles: Record<string, number> = {}
  for (const id of new Set([...Object.keys(rest), ...Object.keys(active)])) muscles[id] = (rest[id] ?? 0) + ((active[id] ?? 0) - (rest[id] ?? 0)) * K
  for (const id of FACE_MOVES) rig.set(id, muscles[id] ?? 0)
  const k = muscles[ex.follow.by] ?? 0
  for (const [id, share] of Object.entries(ex.follow.areas)) rig.follow(id, share * k)
  const peak = Math.max(1e-3, ...ex.steps.map((st) => st.muscles[ex.arrowsFollow] ?? 0))
  const grow = Math.min(1, (muscles[ex.arrowsFollow] ?? 0) / peak)
  const arrows = guideArrows(ex.arrows, { color: '#ffd6e4', color2: '#ffd8b0', glow: true })
  arrows.update(grow, Math.min(1, grow * 3), 0.35)
  scene.add(arrows.group)
  if (ex.hands) {
    const hands = guideHands(ex.hands, { line: '#b3a6ff', fill: '#3d3aa6', glow: true })
    hands.update(grow, 1)
    scene.add(hands.group)
  }
  frame(1.578, 0.4)
} else {
  // Tono: neck and shoulders, the stretched side lit in amber.
  const A = AMBER.light
  const A2 = AMBER.light2
  const side = shot.startsWith('neck-left') ? -1 : 1
  if (shot.startsWith('neck-')) {
    // Tilting toward screen-right (+x) stretches the other side of the neck (screen-left, the figure's right).
    rig.set(side > 0 ? 'sternocleidomastoidRight' : 'sternocleidomastoidLeft', K)
    scene.add(glow([-side * 0.1, 1.452, 0.04], [0.14, 0.05], A, 0.42 * K, side * 0.45))
    scene.add(
      flatArrows(
        [
          { from: [side * 0.02, 1.728, 0.09], via: [side * 0.112, 1.735, 0.09], to: [side * 0.118, 1.628, 0.09] },
          { from: [-side * 0.135, 1.51, 0.09], via: [-side * 0.135, 1.485, 0.09], to: [-side * 0.135, 1.458, 0.09] },
        ] as { from: V3; via: V3; to: V3 }[],
        A,
        A2,
        0.0052,
        K,
      ),
    )
  } else if (shot.startsWith('shoulders')) {
    for (const sx of [-1, 1]) scene.add(glow([sx * 0.13, 1.447, 0.04], [0.16, 0.06], A, 0.42 * K, -sx * 0.42))
    scene.add(
      flatArrows(
        [-1, 1].map((sx) => ({ from: [sx * 0.21, 1.375, 0.09], via: [sx * 0.24, 1.515, 0.09], to: [sx * 0.135, 1.505, 0.09] })) as { from: V3; via: V3; to: V3 }[],
        A,
        A2,
        0.0052,
        K,
      ),
    )
  } else if (shot.startsWith('chest')) {
    for (const sx of [-1, 1]) scene.add(glow([sx * 0.085, 1.29, 0.12], [0.17, 0.11], A, 0.4 * K))
    scene.add(
      flatArrows(
        [-1, 1].map((sx) => ({ from: [sx * 0.04, 1.31, 0.14], via: [sx * 0.13, 1.315, 0.14], to: [sx * 0.215, 1.37, 0.14] })) as { from: V3; via: V3; to: V3 }[],
        A,
        A2,
        0.0052,
        K,
      ),
    )
  }
  frame(1.44, 0.72)
}

if (params.has('grid')) {
  // Debug: a dot every 5 cm on the plane z = 0.09, labelled every 10 cm.
  for (let x = -0.3; x <= 0.301; x += 0.05) for (let y = 1.1; y <= 1.851; y += 0.05) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(Math.abs(Math.round(x * 100) % 10) < 1 && Math.abs(Math.round(y * 100) % 10) < 1 ? 0.004 : 0.002, 8), new THREE.MeshBasicMaterial({ color: 0x44ff88, depthTest: false }))
    d.position.set(x, y, 0.09)
    d.renderOrder = 20
    scene.add(d)
  }
}
renderer.clear()
renderer.render(scene, camera)
;(window as unknown as { done: boolean }).done = true
