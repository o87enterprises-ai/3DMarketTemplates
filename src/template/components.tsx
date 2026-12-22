import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Text,
  useGLTF,
} from '@react-three/drei'
import { Handle } from '@react-three/handle'
import { useFrame } from '@react-three/fiber'
import { useXR } from '@react-three/xr'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { PRODUCTS } from './config'
import { useAppStore } from './store'
import type { Product, SortMode } from './types'

export function SpatialButton({
  position,
  label,
  onClick,
  width = 1.1,
  height = 0.28,
  color = '#e5e7eb',
}: {
  position: [number, number, number]
  label: string
  onClick: () => void
  width?: number
  height?: number
  color?: string
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <group position={position}>
      <mesh
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[width, height, 0.025]} />
        <meshStandardMaterial
          color={hovered ? '#ffffff' : color}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>
      <Text
        position={[0, 0, 0.016]}
        fontSize={height * 0.32}
        color="#111827"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  )
}

function cloneMaterial(material: THREE.Material, color: string) {
  const next = material.clone()
  if (next.name.match(/body|main|leather|frame/i) && 'color' in next) {
    ;(next as THREE.MeshStandardMaterial).color.set(color)
  }
  return next
}

function GlbProduct({ url, color }: { url: string; color: string }) {
  const { scene } = useGLTF(url)
  const model = useMemo(() => scene.clone(true), [scene])

  useEffect(() => {
    model.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => cloneMaterial(m, color))
      } else {
        mesh.material = cloneMaterial(mesh.material, color)
      }
    })
  }, [model, color])

  return <primitive object={model} />
}

function ProceduralProduct({ kind, color }: { kind: Product['kind']; color: string }) {
  const material = (
    <meshStandardMaterial color={color} roughness={0.35} metalness={0.55} />
  )

  switch (kind) {
    case 'headphones':
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.3, 0]}>
            <torusGeometry args={[0.42, 0.06, 16, 48, Math.PI]} />
            {material}
          </mesh>
          <mesh position={[-0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 32]} />
            {material}
          </mesh>
          <mesh position={[0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 32]} />
            {material}
          </mesh>
        </group>
      )
    case 'speaker':
      return (
        <group>
          <mesh><boxGeometry args={[0.6, 0.9, 0.4]} />{material}</mesh>
          <mesh position={[0, 0.1, 0.21]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.04, 32]} />
            <meshStandardMaterial color="#0b0f18" roughness={0.4} />
          </mesh>
        </group>
      )
    case 'lamp':
      return (
        <group>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.34, 0.4, 0.08, 32]} />{material}
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.8, 16]} />{material}
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <coneGeometry args={[0.38, 0.45, 32, 1, true]} />{material}
          </mesh>
        </group>
      )
    case 'console':
      return (
        <group>
          <mesh><boxGeometry args={[0.8, 0.12, 0.55]} />{material}</mesh>
          <mesh position={[-0.25, 0.12, 0]}><boxGeometry args={[0.2, 0.14, 0.2]} />{material}</mesh>
          <mesh position={[0.25, 0.12, 0]}><boxGeometry args={[0.2, 0.14, 0.2]} />{material}</mesh>
        </group>
      )
    case 'chair':
      return (
        <group>
          <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.7, 0.14, 0.65]} />{material}</mesh>
          <mesh position={[0, 0.55, -0.3]}><boxGeometry args={[0.7, 0.8, 0.12]} />{material}</mesh>
          {[[-0.28, -0.25, 0.22], [0.28, -0.25, 0.22], [-0.28, -0.25, -0.22], [0.28, -0.25, -0.22]].map(
            (p, i) => (
              <mesh key={i} position={p as [number, number, number]}>
                <cylinderGeometry args={[0.035, 0.035, 0.55, 12]} />{material}
              </mesh>
            ),
          )}
        </group>
      )
    case 'watch':
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.07, 16, 48]} />{material}
          </mesh>
          <mesh>
            <boxGeometry args={[0.34, 0.34, 0.14]} />
            <meshStandardMaterial color="#0b0f18" roughness={0.25} metalness={0.8} />
          </mesh>
        </group>
      )
    case 'camera':
      return (
        <group>
          <mesh><boxGeometry args={[0.8, 0.55, 0.35]} />{material}</mesh>
          <mesh position={[0, 0, 0.23]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.18, 32]} />
            <meshStandardMaterial color="#0b0f18" roughness={0.2} metalness={0.9} />
          </mesh>
        </group>
      )
    case 'sneaker':
      return (
        <group>
          <mesh position={[0, 0.05, 0]} scale={[1, 0.55, 0.55]}>
            <sphereGeometry args={[0.45, 32, 16]} />{material}
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <boxGeometry args={[0.9, 0.12, 0.35]} />
            <meshStandardMaterial color="#e5e7eb" roughness={0.8} />
          </mesh>
        </group>
      )
  }
}

export function ProductModel({ product, scale = 1 }: { product: Product; scale?: number }) {
  const useGlb = Boolean(product.assetUrl?.toLowerCase().endsWith('.glb'))
  return (
    <group scale={scale}>
      {useGlb ? (
        <GlbProduct url={product.assetUrl!} color={product.color} />
      ) : (
        <ProceduralProduct kind={product.kind} color={product.color} />
      )}
    </group>
  )
}

function sortProducts(products: Product[], sortBy: SortMode) {
  const copy = [...products]
  if (sortBy === 'price-asc') copy.sort((a, b) => a.price - b.price)
  if (sortBy === 'name') copy.sort((a, b) => a.name.localeCompare(b.name))
  return copy
}

function CatalogCard({ product, onSelect }: { product: Product; onSelect: (id: string) => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <group
      onClick={() => onSelect(product.id)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh castShadow>
        <boxGeometry args={[1.25, 0.78, 0.06]} />
        <meshStandardMaterial color={hovered ? '#263041' : '#141a26'} roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, 0.04]}>
        <planeGeometry args={[0.85, 0.38]} />
        <meshStandardMaterial color={product.color} roughness={0.4} metalness={0.2} />
      </mesh>
      <Text position={[0, 0.48, 0.04]} fontSize={0.1} color="#ffffff" anchorX="center">
        {product.name}
      </Text>
      <Text position={[0, -0.43, 0.04]} fontSize={0.085} color="#94a3b8" anchorX="center">
        {product.brand} · ${product.price}
      </Text>
    </group>
  )
}

export function FloatingCatalog() {
  const sortBy = useAppStore((state) => state.sortBy)
  const selectProduct = useAppStore((state) => state.selectProduct)
  const sorted = useMemo(() => sortProducts(PRODUCTS, sortBy), [sortBy])
  const refs = useRef<Array<THREE.Group | null>>([])

  const targets = useMemo(
    () =>
      sorted.map((_, index) => {
        const columns = 4
        const column = index % columns
        const row = Math.floor(index / columns)
        return new THREE.Vector3(
          (column - (columns - 1) / 2) * 1.55,
          -row * 1.05,
          -row * 0.18,
        )
      }),
    [sorted],
  )

  useFrame((state, delta) => {
    const alpha = 1 - Math.exp(-5 * delta)
    sorted.forEach((_, index) => {
      const group = refs.current[index]
      const target = targets[index]
      if (!group || !target) return
      group.position.x = THREE.MathUtils.lerp(group.position.x, target.x, alpha)
      group.position.z = THREE.MathUtils.lerp(group.position.z, target.z, alpha)
      group.position.y = THREE.MathUtils.lerp(
        group.position.y,
        target.y + Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.035,
        alpha,
      )
    })
  })

  return (
    <group>
      {sorted.map((product, index) => (
        <group
          key={product.id}
          ref={(element) => { refs.current[index] = element }}
        >
          <CatalogCard product={product} onSelect={selectProduct} />
        </group>
      ))}
    </group>
  )
}

export function StudioStage() {
  const selectedProductId = useAppStore((state) => state.selectedProductId)
  const addToCart = useAppStore((state) => state.addToCart)
  const product = PRODUCTS.find((item) => item.id === selectedProductId) ?? PRODUCTS[0]
  const session = useXR((state) => state.session)

  return (
    <group>
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={5} position={[0, 4, 3]} scale={[4, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[-4, 2, 0]} scale={[2, 4, 1]} color="#93c5fd" />
        <Lightformer form="rect" intensity={2} position={[4, 2, 0]} scale={[2, 4, 1]} color="#fda4af" />
      </Environment>

      <ContactShadows position={[0, 0.001, 0]} opacity={0.55} scale={8} blur={2.4} far={4} />

      <group position={[0, 1.15, 0]}>
        <ProductModel product={product} scale={1.45} />
      </group>

      <Text position={[0, 2.5, -0.2]} fontSize={0.2} color="#ffffff" anchorX="center">
        {product.name}
      </Text>
      <Text position={[0, 2.25, -0.2]} fontSize={0.12} color="#94a3b8" anchorX="center">
        {product.brand} · ${product.price}
      </Text>

      <SpatialButton
        position={[0, 0.25, 1.4]}
        label="Add to cart"
        onClick={() => addToCart(product.id, product.name)}
      />

      {!session && (
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={2.2}
          maxDistance={5.5}
          target={[0, 1.15, 0]}
        />
      )}
    </group>
  )
}

export function ProductPedestal({
  product,
  position,
}: {
  product: Product
  position: [number, number, number]
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.6, 0.72, 0.9, 32]} />
        <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.3} />
      </mesh>

      <Handle>
        <group position={[0, 1.3, 0]}>
          <ProductModel product={product} scale={0.95} />
        </group>
      </Handle>

      <Text position={[0, 0.08, 0.78]} fontSize={0.12} color="#e5e7eb" anchorX="center">
        {product.name}
      </Text>
      <Text position={[0, -0.12, 0.78]} fontSize={0.09} color="#94a3b8" anchorX="center">
        ${product.price}
      </Text>
    </group>
  )
}

export function CartPanel({ position }: { position: [number, number, number] }) {
  const cart = useAppStore((state) => state.cart)

  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[1.9, 1.15]} />
        <meshStandardMaterial color="#0b1220" />
      </mesh>

      <Text position={[0, 0.42, 0.01]} fontSize={0.13} color="#ffffff" anchorX="center">
        Cart · {cart.length}
      </Text>

      {cart.slice(-4).map((line, index) => (
        <Text
          key={`${line.productId}-${index}`}
          position={[-0.8, 0.2 - index * 0.16, 0.01]}
          fontSize={0.075}
          color="#94a3b8"
          anchorX="left"
        >
          {line.name} × {line.qty}
        </Text>
      ))}

      {cart.length === 0 && (
        <Text position={[0, -0.05, 0.01]} fontSize={0.09} color="#64748b" anchorX="center">
          Empty
        </Text>
      )}
    </group>
  )
}