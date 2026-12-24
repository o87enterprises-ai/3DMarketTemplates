import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

/** Hand-built model of the aniise face cream jar (about 0.72 wide). */

function labelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 616
  canvas.height = 200
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#1d1a16'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 104px "Century Gothic", Futura, Arial, sans-serif'
  ctx.fillText('aniise', 308, 100)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const GOLD = { color: '#e2bd62', metalness: 0.75, roughness: 0.22, emissive: '#3a2a08' }
const WHITE = { color: '#f7f4ee', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }

export function CreamJar() {
  const spin = useRef<THREE.Group>(null)
  const label = useMemo(labelTexture, [])

  // sway rather than spin, so the label stays readable
  useFrame(({ clock }) => {
    if (spin.current) spin.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.8
  })

  return (
    <group rotation-x={0.5}>
      <group ref={spin}>
        {/* body */}
        <mesh position={[0, -0.11, 0]}>
          <cylinderGeometry args={[0.34, 0.33, 0.42, 64]} />
          <meshPhysicalMaterial {...WHITE} />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.342, 0.342, 0.2, 64, 1, true, -0.9, 1.8]} />
          <meshBasicMaterial map={label} transparent toneMapped={false} />
        </mesh>
        {/* gold collar and rim */}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.11, 64]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0.215, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.318, 0.028, 24, 64]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        {/* pump platform */}
        <mesh position={[0, 0.235, 0]}>
          <cylinderGeometry args={[0.27, 0.28, 0.06, 64]} />
          <meshPhysicalMaterial {...WHITE} />
        </mesh>
        {/* dab of cream */}
        {[
          [0, 0.28, 0, 0.05],
          [0.045, 0.275, 0.02, 0.035],
          [-0.035, 0.272, 0.035, 0.03],
          [0.005, 0.315, 0.005, 0.028],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1, 0.75, 1]}>
            <sphereGeometry args={[r, 24, 16]} />
            <meshPhysicalMaterial {...WHITE} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
