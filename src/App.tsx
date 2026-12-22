import { Canvas } from '@react-three/fiber'
import {
  PointerEvents,
  TeleportTarget,
  XR,
  XROrigin,
  noEvents,
} from '@react-three/xr'
import { Suspense, useState } from 'react'
import * as THREE from 'three'
import {
  MarketplaceScene,
  OpenWorldScene,
  StorefrontScene,
} from './template/scenes'
import { useAppStore } from './template/store'
import type { TemplateId } from './template/types'
import { xrStore } from './template/xr'

function XRRig() {
  const [position, setPosition] = useState(() => new THREE.Vector3())

  return (
    <>
      <XROrigin position={position} />

      <TeleportTarget onTeleport={setPosition}>
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
          <planeGeometry args={[80, 80]} />
          <meshStandardMaterial color="#05070c" />
        </mesh>
      </TeleportTarget>
    </>
  )
}

function TemplateScene() {
  const template = useAppStore((state) => state.template)
  if (template === 'storefront') return <StorefrontScene />
  if (template === 'openworld') return <OpenWorldScene />
  return <MarketplaceScene />
}

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'storefront', label: 'Storefront' },
  { id: 'openworld', label: 'Open World' },
]

export default function App() {
  const template = useAppStore((state) => state.template)
  const setTemplate = useAppStore((state) => state.setTemplate)
  const cartCount = useAppStore((state) => state.cart.length)

  return (
    <div className="app">
      <header className="hud">
        <strong>XR Marketplace Templates</strong>

        <nav>
          {TEMPLATES.map((item) => (
            <button
              key={item.id}
              className={template === item.id ? 'active' : ''}
              onClick={() => setTemplate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="xr-actions">
          <button onClick={() => xrStore.enterVR()}>Enter VR</button>
          <button onClick={() => xrStore.enterAR()}>Enter AR</button>
          <span>Cart {cartCount}</span>
        </div>
      </header>

      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 1.6, 4.2], fov: 50 }}
        gl={{ antialias: true }}
        events={noEvents}
      >
        <color attach="background" args={['#05060a']} />
        <fog attach="fog" args={['#05060a', 12, 60]} />

        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 7, 3]} intensity={1.3} castShadow />

        <PointerEvents />

        <XR store={xrStore}>
          <Suspense fallback={null}>
            <XRRig />
            <TemplateScene />
          </Suspense>
        </XR>
      </Canvas>

      <footer className="hint">
        Desktop: drag to orbit · Headset: Enter VR / Enter AR · IWER emulator: Win+Alt+E
      </footer>
    </div>
  )
}