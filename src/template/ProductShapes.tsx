import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CreamJar } from './CreamJar'
import type { NaturalProduct } from './naturalBeautyProducts'

/* Simple hand-built shapes for each product, about 1 unit tall.
   Labels are cut from the product photo: crop = [left, top, right, bottom] in %. */

type Crop = [number, number, number, number]
type Vec = [number, number, number]

function useCrop(url: string, [l, t, r, b]: Crop) {
  const source = useTexture(url)
  return useMemo(() => {
    const tex = source.clone()
    tex.colorSpace = THREE.SRGBColorSpace
    tex.offset.set(l / 100, 1 - b / 100)
    tex.repeat.set((r - l) / 100, (b - t) / 100)
    tex.needsUpdate = true
    return tex
  }, [source, l, t, r, b])
}

const Mat = ({ color, metal = 0, rough = 0.35, opacity = 1 }: { color: string; metal?: number; rough?: number; opacity?: number }) => (
  <meshStandardMaterial color={color} metalness={metal} roughness={rough} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />
)

/** Cylinder; z < 1 squashes it (tubes). */
function Cyl({ at = [0, 0, 0], r, rb = r, h, color, metal, rough, opacity, z = 1, rot }: { at?: Vec; r: number; rb?: number; h: number; color: string; metal?: number; rough?: number; opacity?: number; z?: number; rot?: Vec }) {
  return (
    <mesh position={at} rotation={rot} scale={[1, 1, z]}>
      <cylinderGeometry args={[r, rb, h, 48]} />
      <Mat color={color} metal={metal} rough={rough} opacity={opacity} />
    </mesh>
  )
}

/** Photo label wrapped around the front of a cylinder. */
function Wrap({ url, crop, at = [0, 0, 0], r, rb = r, h, arc = 2.4, z = 1 }: { url: string; crop: Crop; at?: Vec; r: number; rb?: number; h: number; arc?: number; z?: number }) {
  const map = useCrop(url, crop)
  return (
    <mesh position={at} scale={[1, 1, z]}>
      <cylinderGeometry args={[r + 0.003, rb + 0.003, h, 48, 1, true, -arc / 2, arc]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

/** Carton with the photo on its front (and optionally its left side). */
function Carton({ url, front, side, at = [0, 0, 0], size, color }: { url: string; front: Crop; side?: Crop; at?: Vec; size: Vec; color: string }) {
  const frontMap = useCrop(url, front)
  const sideMap = useCrop(url, side ?? front)
  return (
    <mesh position={at}>
      <boxGeometry args={size} />
      {/* face order: +x -x +y -y +z -z */}
      {[0, 1, 2, 3, 4, 5].map((face) =>
        face === 4 || (face === 1 && side) ? (
          <meshBasicMaterial key={face} attach={`material-${face}`} map={face === 4 ? frontMap : sideMap} toneMapped={false} />
        ) : (
          <meshStandardMaterial key={face} attach={`material-${face}`} color={color} roughness={0.5} />
        ),
      )}
    </mesh>
  )
}

function Shape({ product }: { product: NaturalProduct }) {
  const url = product.image

  switch (product.id) {
    case 'restorative-anti-wrinkle-daily-face-cream':
      return <CreamJar />

    case 'peptide-wrinkle-cream':
      return (
        <>
          <Carton url={url} at={[0.2, 0, 0]} size={[0.3, 1.02, 0.12]} front={[55.5, 6, 77.5, 92.5]} side={[48, 6, 55.5, 92.5]} color="#e9e4da" />
          <group position={[-0.24, 0, 0]}>
            <Cyl at={[0, 0.07, 0]} r={0.14} rb={0.11} h={0.84} z={0.45} color="#f4f2ee" />
            <Wrap url={url} crop={[22, 9, 43.5, 82]} at={[0, 0.07, 0]} r={0.14} rb={0.11} h={0.84} z={0.45} />
            <Cyl at={[0, -0.42, 0]} r={0.06} h={0.15} color="#ffffff" />
          </group>
        </>
      )

    case 'ginseng-gold-polypeptide-anti-wrinkle-serum-2-bottles':
      return (
        <>
          {[-0.24, 0.24].map((x) => (
            <group key={x} position={[x, -0.1, 0]}>
              <Cyl r={0.21} h={0.64} color="#d99a14" metal={0.2} rough={0.1} />
              <Wrap url={url} crop={[48, 29, 80, 93]} at={[0, -0.01, 0]} r={0.21} h={0.6} arc={2.8} />
              <Cyl at={[0, 0.37, 0]} r={0.085} rb={0.2} h={0.1} color="#d99a14" metal={0.2} />
              <Cyl at={[0, 0.48, 0]} r={0.095} h={0.14} color="#d9ad52" metal={0.8} rough={0.2} />
              <Cyl at={[0, 0.62, 0]} r={0.06} rb={0.08} h={0.15} color="#111111" />
            </group>
          ))}
        </>
      )

    case 'embryolisse-lait-cr-me-concentr-moisturizer-primer':
      return (
        <>
          <Cyl at={[0, 0.1, 0]} r={0.22} rb={0.16} h={0.9} z={0.4} color="#f3ead6" />
          <Wrap url={url} crop={[33.5, 3, 66, 80]} at={[0, 0.1, 0]} r={0.22} rb={0.16} h={0.9} z={0.4} />
          <Cyl at={[0, -0.44, 0]} r={0.13} h={0.18} color="#f7f5ef" rough={0.6} />
        </>
      )

    case 'the-mist-have-hydrating-toner-face-mist':
      return (
        <>
          <Cyl at={[0, -0.2, 0]} r={0.2} h={0.68} color="#aedbda" rough={0.25} />
          <Wrap url={url} crop={[36, 39, 64, 91]} at={[0, -0.2, 0]} r={0.2} h={0.64} arc={2.8} />
          <Cyl at={[0, 0.21, 0]} r={0.11} h={0.14} color="#f4f4f2" />
          <Cyl at={[0, 0.41, 0]} r={0.1} h={0.27} color="#a9c6d8" metal={0.5} rough={0.25} />
        </>
      )

    case 'glow-restore-batana-oil-hair-mask':
      return (
        <group position={[0, -0.06, 0]}>
          <Cyl r={0.42} h={0.62} color="#1a0f0b" rough={0.12} />
          <Wrap url={url} crop={[22, 31, 82, 74]} at={[0, -0.02, 0]} r={0.42} h={0.46} arc={2.6} />
          <Cyl at={[0, 0.34, 0]} r={0.37} h={0.07} color="#15100d" />
          <mesh position={[0, 0.37, 0]} scale={[1, 0.3, 1]}>
            <sphereGeometry args={[0.33, 24, 10]} />
            <Mat color="#b56f1d" rough={0.95} />
          </mesh>
        </group>
      )

    case 'soothing-natural-body-oil':
      return (
        <>
          <Carton url={url} at={[-0.2, 0, 0]} size={[0.44, 0.92, 0.22]} front={[25, 23, 56, 86]} color="#8f2f1f" />
          <group position={[0.27, -0.11, 0.05]}>
            <Cyl r={0.17} h={0.7} color="#b8561a" rough={0.1} />
            <Wrap url={url} crop={[57.5, 41, 79.5, 80]} at={[0, -0.05, 0]} r={0.17} h={0.56} />
            <Cyl at={[0, 0.43, 0]} r={0.1} h={0.17} color="#c99b45" metal={0.85} rough={0.2} />
          </group>
        </>
      )

    case 'oilwise-anti-stretch-cream-argan-serum-set':
      return (
        <>
          <group position={[-0.24, -0.34, 0.05]}>
            <Cyl r={0.26} h={0.26} color="#14100c" rough={0.15} />
            <Wrap url={url} crop={[14, 72, 53, 89]} at={[0, -0.01, 0]} r={0.26} h={0.21} />
            <Cyl at={[0, 0.2, 0]} r={0.265} h={0.14} color="#0c0c0c" />
          </group>
          <group position={[0.28, -0.1, 0]}>
            <Cyl r={0.18} h={0.74} color="#3d2108" rough={0.08} />
            <Wrap url={url} crop={[61, 47, 82, 83]} at={[0, -0.06, 0]} r={0.18} h={0.5} />
            <Cyl at={[0, 0.44, 0]} r={0.09} h={0.14} color="#0c0c0c" />
            <Cyl at={[0, 0.56, 0]} r={0.025} h={0.12} color="#0c0c0c" />
            <mesh position={[0.05, 0.63, 0]}>
              <boxGeometry args={[0.2, 0.05, 0.07]} />
              <Mat color="#0c0c0c" />
            </mesh>
          </group>
        </>
      )

    case 'lemon-turmeric-kojic-soap':
      return (
        <>
          <Carton url={url} at={[-0.14, 0.08, -0.08]} size={[0.68, 0.58, 0.16]} front={[11, 28, 55, 66]} color="#c89b12" />
          <mesh position={[0.2, -0.22, 0.16]} rotation-y={-0.2}>
            <boxGeometry args={[0.56, 0.36, 0.2]} />
            <Mat color="#f0a11f" rough={0.6} />
          </mesh>
        </>
      )

    case 'collagen-lifting-face-mask':
      return <Carton url={url} size={[0.74, 1.08, 0.12]} front={[14.5, 4.5, 77, 95]} color="#ececea" />

    case 'skin-rejuvenation-led-facial-device':
      return (
        <group>
          <mesh scale={[0.4, 0.55, 0.22]}>
            <sphereGeometry args={[1, 48, 32, 0, Math.PI]} />
            <meshStandardMaterial color="#f4f2f0" roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {[-0.15, 0.15].map((x) => (
            <mesh key={x} position={[x, 0.1, 0.195]} scale={[1.7, 0.7, 0.4]}>
              <sphereGeometry args={[0.052, 24, 16]} />
              <Mat color="#1d1d1f" />
            </mesh>
          ))}
          <mesh position={[0, -0.04, 0.22]} rotation-x={-0.2} scale={[0.75, 1, 0.8]}>
            <coneGeometry args={[0.07, 0.24, 24]} />
            <Mat color="#f4f2f0" rough={0.3} />
          </mesh>
          <mesh position={[0, -0.23, 0.2]} scale={[2.2, 0.55, 0.4]}>
            <sphereGeometry args={[0.052, 24, 16]} />
            <Mat color="#6f6866" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -0.04]} scale={[1, 0.6, 1]}>
            <torusGeometry args={[0.39, 0.03, 12, 48, Math.PI]} />
            <Mat color="#8d9095" />
          </mesh>
        </group>
      )

    case 'rechargeable-makeup-brush-cleaner':
      return (
        <>
          <Cyl at={[0, -0.36, 0]} r={0.3} h={0.34} color="#f3f3f1" />
          <Cyl at={[0, -0.36, 0.3]} rot={[Math.PI / 2, 0, 0]} r={0.055} h={0.015} color="#8b8f94" metal={0.6} />
          <Cyl at={[0, 0.13, 0]} r={0.08} h={0.55} color="#d9dadc" />
          <Cyl at={[0, 0.13, 0.09]} rot={[Math.PI / 2, 0, 0]} r={0.2} h={0.05} color="#9aa0a6" rough={0.8} />
          <Cyl at={[0, 0.16, 0]} r={0.29} h={0.7} color="#dfeaf0" rough={0.05} opacity={0.28} />
          <Cyl at={[0, 0.53, 0]} r={0.3} h={0.06} color="#c9a45a" metal={0.7} rough={0.25} />
        </>
      )

    case 'purebrush-uv-sanitizer':
      return <Sanitizer url={url} />

    case 'body-face-massage-ice-roller':
      return (
        <group rotation-z={0.35} scale={0.85} position={[0, -0.03, 0]}>
          <mesh position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.08, 0.42, 8, 32]} />
            <Mat color="#f2f2f0" rough={0.25} />
          </mesh>
          <Cyl at={[0, 0.08, 0]} r={0.035} h={0.14} color="#cfd2d6" metal={0.8} />
          {[-0.33, 0.33].map((x) => (
            <Cyl key={x} at={[x, 0.24, 0]} r={0.025} h={0.3} color="#cfd2d6" metal={0.8} />
          ))}
          <Cyl at={[0, 0.11, 0]} rot={[0, 0, Math.PI / 2]} r={0.025} h={0.68} color="#cfd2d6" metal={0.8} />
          <Cyl at={[0, 0.36, 0]} rot={[0, 0, Math.PI / 2]} r={0.17} h={0.6} color="#c3c8ce" metal={0.75} rough={0.18} />
        </group>
      )

    case 'comb-scalp-massager':
      return (
        <group rotation-z={0.2}>
          <Cyl at={[0, -0.3, 0]} r={0.085} rb={0.095} h={0.6} color="#b5121b" metal={0.6} rough={0.25} />
          <Cyl at={[0, 0.27, 0]} rot={[Math.PI / 2, 0, 0]} r={0.3} h={0.16} color="#b5121b" metal={0.6} rough={0.25} />
          <Cyl at={[0, 0.27, 0.085]} rot={[Math.PI / 2, 0, 0]} r={0.25} h={0.02} color="#1b1b1d" />
          {[[0.08, 8], [0.15, 14], [0.215, 20]].flatMap(([radius, count]) =>
            Array.from({ length: count }, (_, i) => {
              const a = (i / count) * Math.PI * 2
              return <Cyl key={`${radius}-${i}`} at={[Math.cos(a) * radius, 0.27 + Math.sin(a) * radius, 0.13]} rot={[Math.PI / 2, 0, 0]} r={0.009} h={0.08} color="#3a3a3e" />
            }),
          )}
        </group>
      )

    default:
      return null
  }
}

/** Wall holder with a screen on top and two toothbrushes below. */
function Sanitizer({ url }: { url: string }) {
  const screen = useCrop(url, [24.5, 26.5, 41, 44])
  const face = (y: number): Vec => [0, y, 0.09]
  return (
    <>
      <Cyl at={[0, 0.34, 0]} rot={[Math.PI / 2, 0, 0]} r={0.25} h={0.16} color="#f1f1f3" />
      <Cyl at={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} r={0.25} h={0.16} color="#f1f1f3" />
      <mesh position={[0, 0.17, 0]}>
        <boxGeometry args={[0.5, 0.34, 0.158]} />
        <Mat color="#f1f1f3" />
      </mesh>
      <mesh position={face(0.34)}>
        <circleGeometry args={[0.19, 48]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={face(0)}>
        <circleGeometry args={[0.19, 48]} />
        <Mat color="#0b0b0d" rough={0.15} />
      </mesh>
      {[-0.09, 0.09].map((x) => (
        <group key={x} position={[x, -0.4, 0]}>
          <Cyl r={0.022} h={0.32} color="#ffffff" />
          <Cyl at={[0, -0.22, 0]} r={0.03} rb={0.06} h={0.14} color="#ffffff" />
        </group>
      ))}
      <pointLight position={[0, -0.35, 0.2]} color="#8f7cff" intensity={0.6} distance={1} />
    </>
  )
}

export function ProductShape({ product }: { product: NaturalProduct }) {
  const sway = useRef<THREE.Group>(null)

  // sway rather than spin, so labels stay readable
  useFrame(({ clock }) => {
    if (sway.current) sway.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.55
  })

  // the cream jar already sways and tilts itself
  if (product.id === 'restorative-anti-wrinkle-daily-face-cream') return <CreamJar />

  return (
    <group rotation-x={0.12}>
      <group ref={sway}>
        <Shape product={product} />
      </group>
    </group>
  )
}
