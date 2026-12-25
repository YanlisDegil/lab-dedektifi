import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function CompactBurner({ position = [0, 0, 0], isLit = false, flameIntensity = 1 }) {
  const flameRef = useRef()
  const innerFlameRef = useRef()
  const glowRef = useRef()
  useFrame((state) => {
    const t = state.clock.elapsedTime
    const flicker = Math.sin(t * 19) * 0.045 + Math.sin(t * 31) * 0.018
    if (flameRef.current) {
      flameRef.current.scale.set(1 + flicker, 1 + flicker * 1.8, 1 + flicker)
      flameRef.current.rotation.z = Math.sin(t * 8) * 0.025
    }
    if (innerFlameRef.current) innerFlameRef.current.scale.set(1 - flicker * 0.5, 1 + flicker, 1 - flicker * 0.5)
    if (glowRef.current) glowRef.current.intensity = isLit ? 1.2 + Math.sin(t * 14) * 0.18 : 0
  })
  return (
    <group position={position}>
      {[0, 1, 2].map((index) => {
        const angle = (index / 3) * Math.PI * 2 + Math.PI / 6
        const x = Math.cos(angle)
        const z = Math.sin(angle)
        return (
          <group key={index} position={[x * 0.27, -0.15, z * 0.27]} rotation={[0, -angle, 0]}>
            <mesh position={[0, -0.025, 0]} rotation={[0, 0, -0.12]}>
              <boxGeometry args={[0.16, 0.07, 0.12]} />
              <meshStandardMaterial color="#263449" metalness={0.82} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.035, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 0.12, 20]} />
              <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.22} />
            </mesh>
          </group>
        )
      })}
      <mesh position={[0, -0.12, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.29, 0.2, 40]} />
        <meshStandardMaterial color="#263449" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.015, 0]}>
        <torusGeometry args={[0.235, 0.025, 12, 40]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[0.085, 0.105, 0.24, 28]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.075, 32]} />
        <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.235, 0]}>
        <cylinderGeometry args={[0.075, 0.085, 0.055, 28]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh position={[0.25, -0.105, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 0.2, 18]} />
        <meshStandardMaterial color="#b77932" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0.39, -0.105, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.16, 16]} />
        <meshStandardMaterial color="#172033" roughness={0.72} />
      </mesh>
      {isLit && (
        <group position={[0, 0.26, 0]}>
          <mesh ref={flameRef} position={[0, 0.105 * flameIntensity, 0]}>
            <coneGeometry args={[0.105 * flameIntensity, 0.28 * flameIntensity, 28]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.72} />
          </mesh>
          <mesh ref={innerFlameRef} position={[0, 0.065 * flameIntensity, 0]}>
            <coneGeometry args={[0.052 * flameIntensity, 0.18 * flameIntensity, 24]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.96} />
          </mesh>
          <pointLight ref={glowRef} color="#38bdf8" intensity={1.2} distance={1.8} decay={2} />
        </group>
      )}
    </group>
  )
}
