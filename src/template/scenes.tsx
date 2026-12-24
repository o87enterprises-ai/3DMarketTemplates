import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { DISTRICTS, PRODUCTS } from './config'
import {
  CartPanel,
  FloatingCatalog,
  ProductPedestal,
  SpatialButton,
  StudioStage,
} from './components'
import { useAppStore } from './store'
import type { District } from './types'
import { NaturalBeautyStorefront } from './NaturalBeautyStorefront'

export function MarketplaceScene() {
  return (
    <>
      <group position={[1.9, 0, 0]}>
        <StudioStage />
      </group>
      <group position={[-1.4, 1.5, -2.2]}>
        <FloatingCatalog />
      </group>
    </>
  )
}

export function StorefrontScene() {
  const clearCart = useAppStore((state) => state.clearCart)

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#070a12" />
      </mesh>

      <mesh position={[0, 1.7, -5.2]} receiveShadow>
        <boxGeometry args={[14, 3.4, 0.25]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      <Text position={[0, 2.95, -5.02]} fontSize={0.38} color="#ffffff" anchorX="center">
        NOVA STORE
      </Text>

      {PRODUCTS.slice(0, 6).map((product, index) => (
        <ProductPedestal
          key={product.id}
          product={product}
          position={[-5 + index * 2, 0, 0.4]}
        />
      ))}

      <CartPanel position={[4.6, 1.55, -1.2]} />

      <SpatialButton
        position={[-5.6, 0.45, 1.9]}
        label="Clear cart"
        onClick={clearCart}
      />
    </group>
  )
}

export function NaturalBeautyScene() {
  return <NaturalBeautyStorefront />
}

function BrandDistrict({ district }: { district: District }) {
  return (
    <group position={district.position}>
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 3.6, 3.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>

      <mesh position={[0, 1.8, 1.62]}>
        <planeGeometry args={[4.2, 1.0]} />
        <meshStandardMaterial
          color={district.color}
          emissive={district.color}
          emissiveIntensity={0.35}
        />
      </mesh>

      <Text position={[0, 1.8, 1.65]} fontSize={0.34} color="#ffffff" anchorX="center">
        {district.brand}
      </Text>

      <mesh position={[0, 0.04, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.1, 1.3, 48]} />
        <meshBasicMaterial color={district.color} />
      </mesh>
    </group>
  )
}

function ConcertStage({ position }: { position: [number, number, number] }) {
  const ring = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (ring.current) ring.current.rotation.z = clock.elapsedTime * 0.6
  })

  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]} receiveShadow>
        <cylinderGeometry args={[7, 7, 1, 48]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      <mesh ref={ring} position={[0, 3.2, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[3.2, 0.12, 16, 64]} />
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={1.2} />
      </mesh>

      <Text position={[0, 5.2, 0]} fontSize={0.55} color="#ffffff" anchorX="center">
        LIVE
      </Text>

      <pointLight position={[0, 4.5, 0]} color="#a855f7" intensity={80} distance={18} />
    </group>
  )
}

export function OpenWorldScene() {
  const [visibleIds, setVisibleIds] = useState<string[]>(DISTRICTS.map((d) => d.id))
  const lastKey = useRef('')

  useFrame(({ camera }) => {
    const visible = DISTRICTS.filter(
      (district) =>
        camera.position.distanceTo(new THREE.Vector3(...district.position)) < 42,
    ).map((district) => district.id)

    const key = visible.join('|')
    if (key !== lastKey.current) {
      lastKey.current = key
      setVisibleIds(visible)
    }
  })

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#05070c" />
      </mesh>

      <ConcertStage position={[0, 0, -22]} />

      {DISTRICTS.filter((d) => visibleIds.includes(d.id)).map((district) => (
        <BrandDistrict key={district.id} district={district} />
      ))}
    </>
  )
}