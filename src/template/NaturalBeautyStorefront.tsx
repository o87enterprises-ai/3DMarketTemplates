import {
  Billboard,
  ContactShadows,
  Environment,
  Lightformer,
  Text,
  useTexture,
} from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useXR } from '@react-three/xr'
import { ProductShape } from './ProductShapes'
import { isViewing, useAppStore } from './store'
import { storefrontScroll } from './storefrontScroll'
import logoData from './logo-shapes.json'
import {
  NATURAL_BEAUTY_PRODUCTS,
  type NaturalProduct,
} from './naturalBeautyProducts'

/* ------------------------------------------------------------------ */
/* Layout constants                                                    */
/* ------------------------------------------------------------------ */

const DISPLAY_Z = -3.4
/** eye and view distance of the close-up viewer */
const VIEW_EYE = new THREE.Vector3(0, 1.7, 0.1)
const VIEW_DIST = 2.3

const FLIGHT_SECONDS = 3.8

/** head for the shelves (1) or back to the entrance (0) */
export function fly(target: 0 | 1) {
  storefrontScroll.target = target
  if (useAppStore.getState().naturalInside !== !!target) useAppStore.setState({ naturalInside: !!target })
}

/** shelf layout: 5 across on wide screens, 3 across on phones; `width` is what must stay in frame */
const WIDE = { cols: [-1.36, -0.68, 0, 0.68, 1.36], rows: [2.2, 1.58, 0.96], width: 3.75, lift: 0 }
const TALL = { cols: [-0.7, 0, 0.7], rows: [3.44, 2.82, 2.2, 1.58, 0.96], width: 2.35, lift: 0.45 }
const useTall = () => useThree((s) => s.size.width / s.size.height < 0.85)
const SHOWCASE = new THREE.Vector3(0, 1.7, -2.2)

/* ------------------------------------------------------------------ */
/* Camera path                                                         */
/* ------------------------------------------------------------------ */

const CAM_POS = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.65, 8.5),
  new THREE.Vector3(0, 1.65, 5.5),
  new THREE.Vector3(0, 1.65, 2.6),
  new THREE.Vector3(0, 1.65, 1.2),
  new THREE.Vector3(0, 1.74, 0.1),
  new THREE.Vector3(0, 1.79, -0.2),
])

const CAM_TARGET = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.65, 0),
  new THREE.Vector3(0, 1.65, 0),
  new THREE.Vector3(0, 1.7, -2),
  new THREE.Vector3(0, 1.8, -3.4),
  new THREE.Vector3(0, 1.74, -3.4),
  new THREE.Vector3(0, 1.79, -3.4),
])

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const damp = (a: number, b: number, rate: number, dt: number) =>
  THREE.MathUtils.lerp(a, b, 1 - Math.exp(-rate * dt))

function productPosition(index: number, { cols, rows }: typeof WIDE): [number, number, number] {
  return [cols[index % cols.length], rows[Math.floor(index / cols.length)], DISPLAY_Z]
}

/* ------------------------------------------------------------------ */
/* Scroll input                                                        */
/* ------------------------------------------------------------------ */

function useScrollInput() {
  useEffect(() => {
    // start from the entrance every time the template opens
    storefrontScroll.value = 0
    fly(0)
    let touchY = 0
    const busy = () => isViewing(useAppStore.getState())

    const onWheel = (event: WheelEvent) => {
      if (busy()) return
      event.preventDefault()
      if (Math.abs(event.deltaY) > 2) fly(event.deltaY > 0 ? 1 : 0)
    }
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0
    }
    const onTouchEnd = (e: TouchEvent) => {
      const deltaY = touchY - (e.changedTouches[0]?.clientY ?? touchY)
      // once inside, swipes orbit; only the way in is a swipe
      if (deltaY > 40 && !busy()) fly(1)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') useAppStore.getState().closeNaturalViewer()
      if (busy()) return
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') fly(1)
      if (e.key === 'ArrowUp' || e.key === 'PageUp') fly(0)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
}

/* ------------------------------------------------------------------ */
/* Drag to look around                                                 */
/* ------------------------------------------------------------------ */

const look = { yaw: 0, pitch: 0, dragged: false }
/** the close-up product: angle, momentum and time of last touch */
const turn = { yaw: 0, vel: 0, held: false }

const resetLook = () => {
  look.yaw = 0
  look.pitch = 0
}

function useDragLook() {
  useEffect(() => {
    let last: { x: number; y: number; travel: number; t: number } | null = null
    const viewing = () => isViewing(useAppStore.getState())
    const inside = () => storefrontScroll.value > 0.85

    const onDown = (e: PointerEvent) => {
      if (!(e.target instanceof HTMLCanvasElement)) return
      look.dragged = false
      last = { x: e.clientX, y: e.clientY, travel: 0, t: performance.now() }
      turn.held = viewing()
    }
    const onMove = (e: PointerEvent) => {
      if (!last) return
      const dx = e.clientX - last.x
      const dy = e.clientY - last.y
      const now = performance.now()
      const dt = Math.max(16, now - last.t) / 1000
      last = { x: e.clientX, y: e.clientY, travel: last.travel + Math.hypot(dx, dy), t: now }
      if (last.travel > 6) look.dragged = true
      if (viewing()) {
        turn.yaw += dx * 0.01
        turn.vel = THREE.MathUtils.clamp((dx * 0.01) / dt, -6, 6)
      } else if (look.dragged && inside()) {
        look.yaw -= dx * 0.005
        look.pitch = THREE.MathUtils.clamp(look.pitch + dy * 0.003, -0.2, 0.5)
      }
    }
    const onUp = () => {
      last = null
      turn.held = false
    }
    const onKey = (e: KeyboardEvent) => {
      if (inside() && e.key === 'ArrowLeft') look.yaw -= 0.25
      if (inside() && e.key === 'ArrowRight') look.yaw += 0.25
      if (e.key === 'r' || e.key === 'R') resetLook()
    }

    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    window.addEventListener('dblclick', resetLook)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('dblclick', resetLook)
      resetLook()
    }
  }, [])
}

/** Swing the eye around the point being looked at. */
function orbit(eye: THREE.Vector3, target: THREE.Vector3, yaw: number, pitch: number) {
  const offset = new THREE.Spherical().setFromVector3(eye.clone().sub(target))
  offset.theta += yaw
  offset.phi = THREE.MathUtils.clamp(offset.phi - pitch, 0.3, Math.PI - 0.3)
  return new THREE.Vector3().setFromSpherical(offset).add(target)
}

/* ------------------------------------------------------------------ */
/* Atmosphere                                                          */
/* ------------------------------------------------------------------ */

function WarmAtmosphere() {
  const { scene } = useThree()

  useEffect(() => {
    const prevBg = scene.background
    const prevFog = scene.fog
    scene.background = new THREE.Color('#efe9e1')
    scene.fog = new THREE.Fog('#efe9e1', 14, 40)
    return () => {
      scene.background = prevBg
      scene.fog = prevFog
    }
  }, [scene])

  return null
}

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */

function CameraController() {
  const viewing = useAppStore(isViewing)
  const { camera } = useThree()
  const smooth = useRef({ yaw: 0, pitch: 0 })
  const layout = useTall() ? TALL : WIDE

  useEffect(() => {
    camera.position.copy(CAM_POS.getPoint(0))
    camera.lookAt(CAM_TARGET.getPoint(0))
  }, [camera])

  useFrame((_, delta) => {
    // narrow screens zoom out until the shelves fit across; the close-up frames itself
    const cam = camera as THREE.PerspectiveCamera
    const across = 2 * 3.2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect
    const zoom = viewing ? 1 : Math.min(1, across / layout.width)
    if (cam.zoom !== zoom) {
      cam.zoom = zoom
      cam.updateProjectionMatrix()
    }
    // the close-up has its own fixed eye; the curtain fade hides the jump
    if (viewing) {
      camera.position.copy(VIEW_EYE)
      camera.lookAt(SHOWCASE)
      return
    }

    const goal = storefrontScroll.target
    const step = Math.min(delta, 0.1) / FLIGHT_SECONDS
    storefrontScroll.value = goal > storefrontScroll.value
      ? Math.min(goal, storefrontScroll.value + step)
      : Math.max(goal, storefrontScroll.value - step)
    const t = THREE.MathUtils.smootherstep(storefrontScroll.value, 0, 1)
    // walking back out unwinds the orbit to the front
    if (storefrontScroll.target < 0.85) {
      look.yaw = damp(look.yaw, Math.round(look.yaw / (Math.PI * 2)) * Math.PI * 2, 4, delta)
      look.pitch = damp(look.pitch, 0, 4, delta)
    }
    const s = smooth.current
    s.yaw = damp(s.yaw, look.yaw, 6, delta)
    s.pitch = damp(s.pitch, look.pitch, 6, delta)
    const target = CAM_TARGET.getPoint(t)
    const eye = CAM_POS.getPoint(t)
    target.y += layout.lift * t
    eye.y += layout.lift * t
    camera.position.copy(orbit(eye, target, s.yaw, s.pitch))
    camera.lookAt(target)
  })

  return null
}

/* ------------------------------------------------------------------ */
/* Entrance: the 3D monogram drops in, then you fly through it         */
/* ------------------------------------------------------------------ */

const MONOGRAM = logoData.shapes.map((sh) => {
  const toVec = (p: number[]) => new THREE.Vector2(p[0], p[1])
  const shape = new THREE.Shape(sh.outline.map(toVec))
  sh.holes.forEach((h) => shape.holes.push(new THREE.Path(h.map(toVec))))
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.003, bevelSegments: 2,
  })
  geometry.translate(0, -0.5, -0.07)
  return geometry
})

/** where the flight is, 0 at the door to 1 at the shelves; headsets are always inside */
const useProgress = () => {
  const inXR = useXR((s) => s.session != null)
  return () => (inXR ? 1 : storefrontScroll.value)
}

const span = (v: number, a: number, b: number) => THREE.MathUtils.smoothstep(v, a, b)

function Entrance() {
  const wordmark = useTexture('/brand/natural-beauty-wordmark-black@4x.png', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
  })
  const image = wordmark.image as HTMLImageElement
  const root = useRef<THREE.Group>(null)
  const letters = useRef<THREE.Group>(null)
  const word = useRef<THREE.Mesh>(null)
  const age = useRef(0)
  const progress = useProgress()
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#0b0b0b', roughness: 0.26, metalness: 0.35, transparent: true }),
    [],
  )

  useFrame(({ clock, pointer }, delta) => {
    const g = root.current
    const m = letters.current
    if (!g || !m || !word.current) return
    age.current = Math.min(1, age.current + Math.min(delta, 0.05) / 2.6)
    const drop = 1 - Math.pow(1 - age.current, 3)
    const p = progress()
    const through = span(p, 0.08, 0.5)
    const fade = 1 - span(p, 0.3, 0.5)
    g.visible = fade > 0.01
    material.opacity = fade
    ;(word.current.material as THREE.MeshBasicMaterial).opacity = drop * (1 - span(p, 0, 0.18))
    m.scale.setScalar(1.5 * (0.6 + 0.4 * drop) * (1 + through * through * 5))
    m.position.y = 1.85 + (1 - drop) * 2.2 + Math.sin(clock.elapsedTime * 1.1) * 0.03
    // idle sway and a lean toward the pointer, settling as you fly in
    m.rotation.y = (1 - drop) * Math.PI * 3 + (Math.sin(clock.elapsedTime * 0.6) * 0.16 + pointer.x * 0.25) * (1 - through)
    m.rotation.x = -pointer.y * 0.1 * (1 - through)
  })

  return (
    <group ref={root} position={[0, 0, 3]}>
      <group ref={letters}>
        {MONOGRAM.map((geometry, i) => (
          <mesh key={i} geometry={geometry} material={material} />
        ))}
      </group>
      <mesh ref={word} position={[0, 0.78, 0]}>
        <planeGeometry args={[2.3, (2.3 * image.height) / image.width]} />
        <meshBasicMaterial map={wordmark} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

/** The shelving and its products rise into place behind the monogram. */
function Rise({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const progress = useProgress()
  useFrame(() => {
    const g = group.current
    if (!g) return
    const s = span(progress(), 0.22, 0.72)
    g.visible = s > 0.001
    g.position.y = (s - 1) * 4.6
  })
  return <group ref={group}>{children}</group>
}

/* ------------------------------------------------------------------ */
/* Interior                                                            */
/* ------------------------------------------------------------------ */

function Interior() {
  const { cols, rows } = useTall() ? TALL : WIDE
  const half = cols[cols.length - 1] + 0.39
  const signY = rows[0] + 0.57
  const logo = useTexture('/brand/natural-beauty-lockup-black@4x.png', (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
  })
  const stone = <meshStandardMaterial color="#f7f2ea" roughness={0.55} />
  const post = <meshStandardMaterial color="#c9b48a" metalness={0.6} roughness={0.3} />

  return (
    <group>

      {/* stone base */}
      <mesh position={[0, 0.2, DISPLAY_Z]}>
        <boxGeometry args={[half * 2 + 0.2, 0.4, 0.75]} />
        {stone}
      </mesh>

      {/* open shelves, no back panel */}
      {rows.map((y) => (
        <mesh key={y} position={[0, y - 0.405, DISPLAY_Z]}>
          <boxGeometry args={[half * 2 + 0.06, 0.035, 0.46]} />
          {stone}
        </mesh>
      ))}

      {[-half, half].flatMap((x) =>
        [-0.2, 0.2].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, (signY + 0.23) / 2 + 0.1, DISPLAY_Z + z]}>
            <cylinderGeometry args={[0.018, 0.018, signY + 0.03, 16]} />
            {post}
          </mesh>
        )),
      )}

      {/* sign, readable from the front and the back */}
      <group position={[0, signY, DISPLAY_Z]}>
        <mesh>
          <boxGeometry args={[half * 2 + 0.06, 0.5, 0.05]} />
          {stone}
        </mesh>
        {[0, Math.PI].map((ry) => (
          <mesh key={ry} rotation-y={ry} position={[0, 0, ry ? -0.027 : 0.027]}>
            <planeGeometry args={[0.81, 0.42]} />
            <meshBasicMaterial map={logo} transparent toneMapped={false} />
          </mesh>
        ))}
      </group>

      {[1.2, -1.2].map((z) => (
        <pointLight key={z} position={[0, signY + 0.53, DISPLAY_Z + z]} color="#fff3e2" intensity={7} distance={7} />
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Product card + highlights                                           */
/* ------------------------------------------------------------------ */

function AnimatedHighlight({ text, index }: { text: string; index: number }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    setShown(false)
    const timer = setTimeout(() => setShown(true), 250 + index * 220)
    return () => clearTimeout(timer)
  }, [text, index])

  return (
    <group position={[0, -index * 0.16, 0]} scale={shown ? 1 : 0.001}>
      <Text
        fontSize={0.055}
        color="#2b2825"
        anchorX="left"
        anchorY="middle"
        maxWidth={1.1}
      >
        {`• ${text}`}
      </Text>
    </group>
  )
}

function ShowcasePanel({
  product,
  position,
}: {
  product: NaturalProduct
  position: [number, number, number]
}) {
  const addToCart = useAppStore((s) => s.addToCart)
  const selectNaturalProduct = useAppStore((s) => s.selectNaturalProduct)
  const [addHover, setAddHover] = useState(false)
  const [backHover, setBackHover] = useState(false)

  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[1.35, 1.15]} />
        <meshBasicMaterial color="#efe9e1" transparent opacity={0.82} toneMapped={false} />
      </mesh>

      <Text
        position={[-0.6, 0.48, 0.01]}
        fontSize={0.075}
        color="#5c5852"
        anchorX="left"
      >
        {product.category}
      </Text>
      <Text
        position={[-0.6, 0.41, 0.01]}
        anchorY="top"
        fontSize={0.075}
        color="#0e0e0e"
        anchorX="left"
        maxWidth={1.2}
      >
        {product.name}
      </Text>
      <Text
        position={[-0.6, 0.13, 0.01]}
        fontSize={0.11}
        color="#0e0e0e"
        anchorX="left"
      >
        ${product.price.toFixed(2)}
      </Text>

      <group position={[-0.6, -0.02, 0.01]}>
        {product.highlights.map((h, i) => (
          <AnimatedHighlight key={`${product.id}-${i}`} text={h} index={i} />
        ))}
      </group>

      {/* Add to bag button */}
      <mesh
        position={[-0.3, -0.47, 0.02]}
        onClick={(e) => {
          e.stopPropagation()
          addToCart(product.id, product.name)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setAddHover(true)
        }}
        onPointerOut={() => setAddHover(false)}
      >
        <boxGeometry args={[0.62, 0.14, 0.02]} />
        <meshBasicMaterial color={addHover ? '#3a3835' : '#0e0e0e'} toneMapped={false} />
      </mesh>
      <Text
        position={[-0.3, -0.47, 0.035]}
        fontSize={0.06}
        color="#f7f4ee"
        anchorX="center"
        anchorY="middle"
      >
        Add to bag
      </Text>

      {/* Back button */}
      <mesh
        position={[0.38, -0.47, 0.02]}
        onClick={(e) => {
          e.stopPropagation()
          selectNaturalProduct(null)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setBackHover(true)
        }}
        onPointerOut={() => setBackHover(false)}
      >
        <boxGeometry args={[0.42, 0.14, 0.02]} />
        <meshBasicMaterial color={backHover ? '#cfc6b9' : '#ded6ca'} toneMapped={false} />
      </mesh>
      <Text
        position={[0.38, -0.47, 0.035]}
        fontSize={0.06}
        color="#0e0e0e"
        anchorX="center"
        anchorY="middle"
      >
        Back
      </Text>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Product on display                                                  */
/* ------------------------------------------------------------------ */

function DisplayProduct({ product, index }: { product: NaturalProduct; index: number }) {
  const selectNaturalProduct = useAppStore((s) => s.selectNaturalProduct)
  const [hovered, setHovered] = useState(false)
  const body = useRef<THREE.Group>(null)
  const arrive = useRef<THREE.Group>(null)
  const progress = useProgress()
  const tall = useTall()

  useFrame((_, delta) => {
    const s = span(progress(), 0.45 + index * 0.022, 0.67 + index * 0.022)
    if (arrive.current) {
      arrive.current.scale.setScalar(0.001 + s)
      arrive.current.rotation.y = (1 - s) * Math.PI * 1.5
    }
    const g = body.current
    if (!g) return
    g.scale.setScalar(damp(g.scale.x, hovered ? 1.14 : 1, 9, delta))
    g.position.z = damp(g.position.z, hovered ? 0.12 : 0, 9, delta)
  })

  return (
    <group position={productPosition(index, tall ? TALL : WIDE)}>
      <group
        ref={body}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation()
          if (look.dragged || storefrontScroll.value < 0.7) return
          selectNaturalProduct(product.id)
        }}
      >
        <group ref={arrive}>
          <group scale={0.36}>
            <ProductShape product={product} />
          </group>
        </group>
      </group>
      <Billboard position={[0, tall ? -0.205 : -0.23, 0.12]}>
        <Text fontSize={tall ? 0.038 : 0.032} color="#2b2825" anchorX="center" anchorY="top" textAlign="center" maxWidth={tall ? 0.68 : 0.64}>
          {product.name}
        </Text>
        <Text position={[0, tall ? -0.098 : -0.082, 0]} fontSize={tall ? 0.046 : 0.036} color="#7a5c22" anchorX="center" anchorY="top">
          ${product.price.toFixed(2)}
        </Text>
      </Billboard>
    </group>
  )
}

/** The brand showcase photo from the NB site, filling the view behind the viewer. */
function ShowcaseBackdrop() {
  const photo = useTexture('/brand/showcase.jpg')
  const mesh = useRef<THREE.Mesh>(null)
  // same treatment as the site's #backdrop: slight blur, soft cream wash
  const map = useMemo(() => {
    const image = photo.image as HTMLImageElement
    const canvas = document.createElement('canvas')
    canvas.width = image.width * 2
    canvas.height = image.height * 2
    const ctx = canvas.getContext('2d')!
    ctx.filter = 'blur(2px) saturate(0.96)'
    ctx.drawImage(image, -4, -4, canvas.width + 8, canvas.height + 8)
    ctx.filter = 'none'
    ctx.fillStyle = 'rgba(239,233,225,0.18)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [photo])

  // stay square to the camera and cover the screen (CSS "cover", position 50% 60%)
  useFrame(({ camera }) => {
    const m = mesh.current
    if (!m) return
    const distance = VIEW_DIST + 0.8
    const cam = camera as THREE.PerspectiveCamera
    const height = 2 * distance * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const width = height * cam.aspect
    m.position.set(0, 0, -distance).applyQuaternion(cam.quaternion).add(cam.position)
    m.quaternion.copy(cam.quaternion)
    m.scale.set(width, height, 1)
    const ratio = cam.aspect / 1.5
    map.repeat.set(Math.min(1, ratio), Math.min(1, 1 / ratio))
    map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) * 0.4)
  })

  return (
    // swallows clicks so the hidden shelves behind can't be picked
    <mesh ref={mesh} onClick={(e) => e.stopPropagation()} onPointerOver={(e) => e.stopPropagation()}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

/** Product in the close-up: drops in, floats, and turns with a flick. */
function ViewerProduct({ product }: { product: NaturalProduct }) {
  const holder = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const age = useRef(0)
  const shadow = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(60,45,25,0.38)')
    g.addColorStop(1, 'rgba(60,45,25,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(canvas)
  }, [])

  useEffect(() => {
    turn.yaw = 0
    turn.vel = 0
  }, [])

  useFrame(({ camera, clock }, delta) => {
    const cam = camera as THREE.PerspectiveCamera
    age.current = Math.min(1, age.current + delta / 1.3)
    const intro = 1 - Math.pow(1 - age.current, 3)
    if (!turn.held) {
      turn.yaw += turn.vel * delta
      turn.vel = damp(turn.vel, 0, 2.2, delta)
    }
    const viewH = 2 * VIEW_DIST * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const narrow = cam.aspect < 0.9
    const h = holder.current
    const g = spin.current
    if (!h || !g) return
    h.position.set(narrow ? 0 : viewH * cam.aspect * 0.18, narrow ? 0.4 : 0, 0)
    g.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.02 + (1 - intro) * 0.5
    g.rotation.y = turn.yaw + (1 - intro) * Math.PI * 1.4
    g.scale.setScalar((0.6 + 0.4 * intro) * (narrow ? 0.7 : 1))
  })

  return (
    <group ref={holder}>
      <group ref={spin}>
        <ProductShape product={product} />
      </group>
      <mesh position={[0, -0.66, 0]} rotation-x={-Math.PI / 2 + 0.25}>
        <planeGeometry args={[1.2, 0.5]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

function Showcase() {
  const id = useAppStore((s) => s.naturalSelectedId ?? (s.naturalBag ? s.naturalLastId : null))
  const viewing = useAppStore(isViewing)
  const selected = useAppStore((s) => s.naturalSelectedId)
  const inXR = useXR((s) => s.session != null)
  const product = NATURAL_BEAUTY_PRODUCTS.find((p) => p.id === id)
  if (!viewing) return null
  return (
    <>
      <ShowcaseBackdrop />
      <group position={SHOWCASE}>
        {inXR && selected && product && (
          <ShowcasePanel key={product.id} product={product} position={[-0.68, 0, 0]} />
        )}
        <pointLight position={[0.6, 0.6, 1.1]} intensity={2.2} color="#fff6ea" />
        {product && <ViewerProduct key={product.id} product={product} />}
      </group>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Scene wrapper                                                       */
/* ------------------------------------------------------------------ */

export function NaturalBeautyStorefront() {
  const viewing = useAppStore(isViewing)
  useScrollInput()
  useDragLook()

  return (
    <>
      <WarmAtmosphere />
      <CameraController />

      <ambientLight intensity={0.4} color="#fff5e6" />
      <directionalLight
        position={[3, 6, 4]}
        intensity={1.1}
        color="#fff1dd"
        castShadow
      />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.5}
          position={[0, 4, 2]}
          scale={[4, 2, 1]}
          color="#fff1dd"
        />
      </Environment>

      <group visible={!viewing}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, -3.5]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial color="#e4dbcd" roughness={0.75} />
      </mesh>
        <Entrance />
        <Rise>
          <Interior />
          {NATURAL_BEAUTY_PRODUCTS.map((product, index) => (
            <DisplayProduct key={product.id} product={product} index={index} />
          ))}
        </Rise>
      </group>

      <Showcase />

      <ContactShadows
        position={[0, 0.01, -2]}
        opacity={0.4}
        scale={8}
        blur={2.2}
      />
    </>
  )
}