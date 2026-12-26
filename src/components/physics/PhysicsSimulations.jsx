import React, { useEffect, useRef, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { Text, Line } from '@react-three/drei'
import * as THREE from 'three'

// ============================================================
// 1. PENDULUM SCENE (WITH ADJUSTABLE BOB WEIGHT & VISUAL MATERIAL)
// ============================================================
export function PendulumScene({
  length = 2.0,
  mass = 1.0,
  gravity = 9.81,
  angle0Deg = 30,
  isPlaying = true,
}) {
  const pivotRef = useRef()
  const angleRef = useRef((angle0Deg * Math.PI) / 180)
  const angularVelocityRef = useRef(0)
  const angle0Rad = (angle0Deg * Math.PI) / 180

  useEffect(() => {
    angleRef.current = angle0Rad
    angularVelocityRef.current = 0
  }, [angle0Rad, length, gravity])

  // Integrate the nonlinear pendulum equation: theta'' = -(g/L) * sin(theta).
  // RK4 with a capped substep keeps the simulation stable across frame-rate changes.
  useFrame((_, delta) => {
    if (!isPlaying) return

    let remaining = Math.min(delta, 0.05)
    const gravityOverLength = gravity / length

    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120)
      const theta = angleRef.current
      const angularVelocity = angularVelocityRef.current

      const k1Theta = angularVelocity
      const k1Velocity = -gravityOverLength * Math.sin(theta)

      const k2Theta = angularVelocity + (k1Velocity * dt) / 2
      const k2Velocity = -gravityOverLength * Math.sin(theta + (k1Theta * dt) / 2)

      const k3Theta = angularVelocity + (k2Velocity * dt) / 2
      const k3Velocity = -gravityOverLength * Math.sin(theta + (k2Theta * dt) / 2)

      const k4Theta = angularVelocity + k3Velocity * dt
      const k4Velocity = -gravityOverLength * Math.sin(theta + k3Theta * dt)

      angleRef.current += (dt / 6) * (k1Theta + 2 * k2Theta + 2 * k3Theta + k4Theta)
      angularVelocityRef.current += (dt / 6) * (k1Velocity + 2 * k2Velocity + 2 * k3Velocity + k4Velocity)
      remaining -= dt
    }

    if (pivotRef.current) {
      pivotRef.current.rotation.z = angleRef.current
    }
  })

  // Bob size scales with cube root of mass
  const bobRadius = 0.12 * Math.cbrt(mass)

  return (
    <group position={[0, 1.6, 0]}>
      {/* Ceiling Pivot Mount */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.12, 24]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[1.8, 0.1, 0.8]} />
        <meshStandardMaterial color="#334155" metalness={0.7} />
      </mesh>

      {/* Rotating Pendulum Assembly */}
      <group ref={pivotRef}>
        <mesh position={[0, -length / 2, 0]}>
          <cylinderGeometry args={[0.02, 0.02, length, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Shiny Pendulum Bob with Visual Weight Appearance */}
        <group position={[0, -length, 0]}>
          <mesh>
            <sphereGeometry args={[bobRadius, 32, 32]} />
            <meshStandardMaterial
              color={mass < 0.5 ? '#f59e0b' : mass > 3 ? '#475569' : '#38bdf8'}
              emissive={mass < 0.5 ? '#b45309' : mass > 3 ? '#1e293b' : '#0284c7'}
              emissiveIntensity={0.6}
              metalness={0.85}
              roughness={0.15}
            />
          </mesh>
          <Text
            position={[0, -bobRadius - 0.22, 0]}
            fontSize={0.14}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.015}
            outlineColor="#000000"
          >
            {`${mass.toFixed(1)} kg`}
          </Text>
        </group>
      </group>
    </group>
  )
}

// ============================================================
// 2. WAVE SCENE
// ============================================================
export function WaveScene({
  amplitude = 0.8,
  frequency = 1.0,
  mode = 'single',
}) {
  const lineRef = useRef()
  const pointCount = 100
  const width = 9

  useFrame((state) => {
    if (!lineRef.current) return
    const t = state.clock.elapsedTime
    const positions = lineRef.current.geometry.attributes.position.array

    for (let i = 0; i < pointCount; i++) {
      const x = (i / (pointCount - 1)) * width - width / 2
      let y = 0

      if (mode === 'single') {
        const k = (2 * Math.PI) / 3
        y = amplitude * Math.sin(2 * Math.PI * frequency * t - k * x)
      } else if (mode === 'interference') {
        const k = (2 * Math.PI) / 3
        y =
          amplitude * Math.sin(2 * Math.PI * frequency * t - k * x) +
          amplitude * Math.sin(2 * Math.PI * frequency * t + k * x)
      } else if (mode === 'standing') {
        const k = (Math.PI * 2) / 4
        y = 2 * amplitude * Math.sin(k * (x + width / 2)) * Math.cos(2 * Math.PI * frequency * t)
      }

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = 0
    }
    lineRef.current.geometry.attributes.position.needsUpdate = true
  })

  const initialPositions = useMemo(() => {
    const pos = new Float32Array(pointCount * 3)
    for (let i = 0; i < pointCount; i++) {
      pos[i * 3] = (i / (pointCount - 1)) * width - width / 2
      pos[i * 3 + 1] = 0
      pos[i * 3 + 2] = 0
    }
    return pos
  }, [pointCount, width])

  return (
    <group position={[0, 0, 0]}>
      <line ref={lineRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={pointCount}
            array={initialPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#38bdf8" linewidth={3.5} />
      </line>

      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={2}
            array={new Float32Array([-width / 2, 0, 0, width / 2, 0, 0])}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#64748b" transparent opacity={0.6} />
      </line>

      {Array.from({ length: 18 }).map((_, i) => (
        <WaveBead
          key={i}
          x={(i / 17) * width - width / 2}
          amplitude={amplitude}
          frequency={frequency}
          mode={mode}
        />
      ))}
    </group>
  )
}

function WaveBead({ x, amplitude, frequency, mode }) {
  const meshRef = useRef()

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime
    let y = 0
    if (mode === 'single') {
      const k = (2 * Math.PI) / 3
      y = amplitude * Math.sin(2 * Math.PI * frequency * t - k * x)
    } else if (mode === 'standing') {
      const k = (Math.PI * 2) / 4
      y = 2 * amplitude * Math.sin(k * (x + 4.5)) * Math.cos(2 * Math.PI * frequency * t)
    } else {
      const k = (2 * Math.PI) / 3
      y =
        amplitude * Math.sin(2 * Math.PI * frequency * t - k * x) +
        amplitude * Math.sin(2 * Math.PI * frequency * t + k * x)
    }
    meshRef.current.position.set(x, y, 0)
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.09, 14, 14]} />
      <meshStandardMaterial color="#60a5fa" emissive="#0284c7" emissiveIntensity={1} />
    </mesh>
  )
}

// ============================================================
// 3. DETAILED 3D EARTH GLOBE & GEOMAGNETIC SHIELD (MAGNETOSPHERE)
// ============================================================
export function EarthMagnetismScene({ showFieldLines = true, showSolarWind = true }) {
  const earthRef = useRef()
  const cloudsRef = useRef()
  const magnetosphereRef = useRef()
  const [surfaceTexture, cloudsTexture, normalTexture] = useLoader(THREE.TextureLoader, [
    'https://unpkg.com/three@0.170.0/examples/textures/planets/earth_atmos_2048.jpg',
    'https://unpkg.com/three@0.170.0/examples/textures/planets/earth_clouds_1024.png',
    'https://unpkg.com/three@0.170.0/examples/textures/planets/earth_normal_2048.jpg',
  ])

  useEffect(() => {
    surfaceTexture.colorSpace = THREE.SRGBColorSpace
    cloudsTexture.colorSpace = THREE.SRGBColorSpace
  }, [surfaceTexture, cloudsTexture])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    if (earthRef.current) earthRef.current.rotation.y = time * 0.055
    if (cloudsRef.current) cloudsRef.current.rotation.y = time * 0.067
    if (magnetosphereRef.current) magnetosphereRef.current.rotation.y = time * 0.018
  })

  // Dipole field lines: r = L * sin(theta)^2. Several L values show
  // the field's three-dimensional shape around the tilted magnetic axis.
  const earthDipoleLines = useMemo(() => {
    const curves = []
    const lineCount = 28
    const shellLevels = [1.9, 2.15, 2.4, 2.7, 3.05]
    for (let i = 0; i < lineCount; i++) {
      const azimuth = (i / lineCount) * Math.PI * 2
      const L = shellLevels[i % shellLevels.length]
      const points = []
      for (let step = 0; step <= 64; step++) {
        const theta = 0.12 + (step / 64) * (Math.PI - 0.24)
        const r = L * Math.sin(theta) ** 2
        const radial = r * Math.sin(theta)
        const y = r * Math.cos(theta)
        points.push(new THREE.Vector3(Math.cos(azimuth) * radial, y, Math.sin(azimuth) * radial))
      }
      curves.push(new THREE.CatmullRomCurve3(points))
    }
    return curves
  }, [])

  return (
    <group position={[0, 0, 0]}>
      <group rotation={[0, 0, 0.41]}>
        <group ref={earthRef}>
          <mesh>
            <sphereGeometry args={[1.5, 96, 96]} />
            <meshStandardMaterial map={surfaceTexture} normalMap={normalTexture} normalScale={[0.38, 0.38]} roughness={0.88} metalness={0.02} />
          </mesh>
          <group ref={cloudsRef}>
            <mesh>
              <sphereGeometry args={[1.515, 72, 72]} />
              <meshBasicMaterial map={cloudsTexture} transparent opacity={0.62} depthWrite={false} />
            </mesh>
          </group>
          <mesh>
            <sphereGeometry args={[1.59, 64, 64]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.13} side={THREE.BackSide} depthWrite={false} />
          </mesh>
        </group>

        <mesh>
          <cylinderGeometry args={[0.012, 0.012, 3.75, 12]} />
          <meshBasicMaterial color="#e2e8f0" transparent opacity={0.55} />
        </mesh>
        <Text position={[0, 2.03, 0]} fontSize={0.16} color="#ffffff">Kuzey Kutbu</Text>
        <Text position={[0, -2.03, 0]} fontSize={0.16} color="#ffffff">Güney Kutbu</Text>

        <mesh position={[0, 1.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.47, 0.045, 12, 64]} />
          <meshStandardMaterial color="#22c55e" emissive="#10b981" emissiveIntensity={2.1} transparent opacity={0.8} />
        </mesh>
        <mesh position={[0, -1.43, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.47, 0.045, 12, 64]} />
          <meshStandardMaterial color="#a855f7" emissive="#8b5cf6" emissiveIntensity={2.0} transparent opacity={0.72} />
        </mesh>
      </group>

      {showFieldLines && (
        <group ref={magnetosphereRef} rotation={[0, 0, 0.41 - 0.2]}>
          {earthDipoleLines.map((curve, idx) => (
            <mesh key={idx}>
              <tubeGeometry args={[curve, 72, idx % 4 === 0 ? 0.018 : 0.012, 8, false]} />
              <meshStandardMaterial color={idx % 4 === 0 ? "#67e8f9" : "#38bdf8"} emissive="#0284c7" emissiveIntensity={idx % 4 === 0 ? 1.1 : 0.65} transparent opacity={idx % 4 === 0 ? 0.62 : 0.38} />
            </mesh>
          ))}
        </group>
      )}

      {showSolarWind && (
        <group position={[-5, 0, 0]}>
          {Array.from({ length: 32 }).map((_, i) => <SolarParticle key={i} index={i} />)}
        </group>
      )}
    </group>
  )
}

function SolarParticle({ index }) {
  const ref = useRef()
  const yOffset = (index - 12) * 0.25
  const zOffset = (index % 5 - 2) * 0.4

  useFrame((state) => {
    if (!ref.current) return
    const t = (state.clock.elapsedTime * 2.5 + index * 0.3) % 4
    ref.current.position.x = -5 + t * 3.5
    // Deflect outward around Earth's magnetosphere boundary
    const distFromOrigin = Math.sqrt(ref.current.position.x ** 2 + yOffset ** 2)
    if (distFromOrigin < 2.5) {
      ref.current.position.y = yOffset * 1.5
    } else {
      ref.current.position.y = yOffset
    }
  })

  return (
    <mesh ref={ref} position={[-5, yOffset, zOffset]}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={2} />
    </mesh>
  )
}

// ============================================================
// 4. SOLAR SYSTEM & HELIOSPHERIC SHIELD SCENE
// ============================================================
export function SolarSystemMagnetismScene() {
  const earthOrbitRef = useRef()
  const sunRef = useRef()

  useFrame((state) => {
    if (earthOrbitRef.current) {
      earthOrbitRef.current.rotation.y = state.clock.elapsedTime * 0.3
    }
    if (sunRef.current) {
      sunRef.current.rotation.y = state.clock.elapsedTime * 0.1
    }
  })

  return (
    <group position={[0, 0, 0]}>
      {/* GLOWING CENTRAL SUN */}
      <mesh ref={sunRef}>
        <sphereGeometry args={[1.4, 36, 36]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={2.5}
          roughness={0.2}
        />
      </mesh>
      <pointLight color="#fef08a" intensity={4} distance={20} />

      {/* Sun Solar Magnetic Flares / Corona Loops */}
      {[-0.6, 0.2, 0.8].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[0, i * 1.5, 0]}>
          <torusGeometry args={[1.6, 0.04, 12, 32, Math.PI]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#ea580c"
            emissiveIntensity={2}
          />
        </mesh>
      ))}

      {/* Earth Orbit Circle Line */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.5, 0.015, 8, 64]} />
        <meshBasicMaterial color="#334155" transparent opacity={0.5} />
      </mesh>

      {/* Earth Orbiting with its Magnetosphere Shield */}
      <group ref={earthOrbitRef}>
        <group position={[4.5, 0, 0]}>
          {/* Earth Body */}
          <mesh>
            <sphereGeometry args={[0.35, 24, 24]} />
            <meshStandardMaterial color="#0284c7" emissive="#0369a1" emissiveIntensity={0.5} />
          </mesh>
          {/* Earth's Bow Shock / Protective Magnetic Cavity */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.65, 0.03, 12, 24, Math.PI]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={1.5}
            />
          </mesh>
          <Text position={[0, 0.55, 0]} fontSize={0.14} color="#ffffff">
            Dünya (Manyetosfer)
          </Text>
        </group>
      </group>
    </group>
  )
}

// ============================================================
// 5. STANDARD LAB BAR MAGNET (NO COMPASS CLUTTER)
// ============================================================
export function BarMagnetScene({ showFieldLines = true }) {
  const lines = useMemo(() => {
    const curves = []
    const lineCount = 14
    for (let i = 0; i < lineCount; i++) {
      const angle = (i / lineCount) * Math.PI * 2
      const radius = 1.1 + (i % 3) * 0.6
      const points = []
      for (let step = 0; step <= 32; step++) {
        const theta = (step / 32) * Math.PI
        const r = radius * Math.sin(theta)
        const x = Math.cos(angle) * r
        const y = 1.8 * Math.cos(theta)
        const z = Math.sin(angle) * r
        points.push(new THREE.Vector3(x, y, z))
      }
      curves.push(new THREE.CatmullRomCurve3(points))
    }
    return curves
  }, [])

  return (
    <group position={[0, 0, 0]}>
      {/* North Pole Half (Red Metallic) */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.6, 1.2, 0.6]} />
        <meshStandardMaterial color="#ef4444" roughness={0.2} metalness={0.6} />
      </mesh>
      <Text position={[0, 0.6, 0.31]} fontSize={0.32} color="#ffffff">
        N
      </Text>
      <Text position={[0, 0.6, -0.31]} rotation={[0, Math.PI, 0]} fontSize={0.32} color="#ffffff">
        N
      </Text>

      {/* South Pole Half (Blue Metallic) */}
      <mesh position={[0, -0.6, 0]}>
        <boxGeometry args={[0.6, 1.2, 0.6]} />
        <meshStandardMaterial color="#2563eb" roughness={0.2} metalness={0.6} />
      </mesh>
      <Text position={[0, -0.6, 0.31]} fontSize={0.32} color="#ffffff">
        S
      </Text>
      <Text position={[0, -0.6, -0.31]} rotation={[0, Math.PI, 0]} fontSize={0.32} color="#ffffff">
        S
      </Text>

      {/* Field Lines */}
      {showFieldLines && (
        <group>
          {lines.map((curve, idx) => (
            <mesh key={idx}>
              <tubeGeometry args={[curve, 40, 0.016, 8, false]} />
              <meshStandardMaterial
                color="#38bdf8"
                transparent
                opacity={0.45}
                emissive="#0284c7"
                emissiveIntensity={0.5}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

// ============================================================
// 6. PROJECTILE MOTION SCENE (0 - 200 METERS WITH CLEAR METERS)
// ============================================================
export function ProjectileScene({
  v0 = 25,
  angleDeg = 45,
  gravity = 9.81,
  isFired = false,
  flightTimeProgress = 0,
}) {
  const angleRad = (angleDeg * Math.PI) / 180
  const tTotal = (2 * v0 * Math.sin(angleRad)) / gravity
  const xMax = (v0 * v0 * Math.sin(2 * angleRad)) / gravity
  const yMax = (v0 * Math.sin(angleRad)) ** 2 / (2 * gravity)

  const scale = 0.08
  const startX = -6

  const currentTime = flightTimeProgress * tTotal
  const currentX = v0 * Math.cos(angleRad) * currentTime
  const currentY = Math.max(0, v0 * Math.sin(angleRad) * currentTime - 0.5 * gravity * currentTime * currentTime)

  const trajectoryPoints = useMemo(() => {
    const pts = []
    const steps = 60
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * tTotal
      const px = v0 * Math.cos(angleRad) * t * scale + startX
      const py = (v0 * Math.sin(angleRad) * t - 0.5 * gravity * t * t) * scale - 1.2
      pts.push(new THREE.Vector3(px, py, 0))
    }
    return pts
  }, [v0, angleRad, gravity, tTotal, scale, startX])

  const distanceMarkers = [0, 20, 40, 60, 80, 100, 150, 200, 250]

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[4, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 6]} />
        <meshStandardMaterial color="#166534" roughness={0.7} />
      </mesh>

      {distanceMarkers.map((meter) => {
        const xPos = meter * scale + startX
        return (
          <group key={meter} position={[xPos, -1.23, 0]}>
            <mesh>
              <boxGeometry args={[0.06, 0.02, 1.4]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <Text
              position={[0, 0.02, 0.9]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.22}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {`${meter}m`}
            </Text>
          </group>
        )
      })}

      {/* Educational tabletop projectile-motion apparatus */}
      <group position={[startX, -1.2, 0]}>
        {/* Weighted instrument base with rubber feet */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[1.75, 0.16, 1.02]} />
          <meshStandardMaterial color="#172b43" metalness={0.58} roughness={0.3} />
        </mesh>
        {[-0.68, 0.68].map((x) => [-0.36, 0.36].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -0.015, z]}>
            <cylinderGeometry args={[0.11, 0.11, 0.07, 20]} />
            <meshStandardMaterial color="#0b1220" roughness={0.86} />
          </mesh>
        )))}
        {/* Upright angle-adjustment bracket */}
        <mesh position={[-0.12, 0.38, 0]}>
          <boxGeometry args={[0.16, 0.55, 0.62]} />
          <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.28} />
        </mesh>
        {/* Graduated angle scale behind the barrel */}
        <mesh position={[0.04, 0.52, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.018, 8, 64, Math.PI * 0.78]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.45} roughness={0.38} />
        </mesh>
        <mesh position={[0.04, 0.52, -0.17]}>
          <cylinderGeometry args={[0.055, 0.055, 0.08, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Pivoting, enclosed launcher tube: intentionally a lab instrument, not a weapon */}
        <group position={[0.04, 0.55, 0]} rotation={[0, 0, angleRad]}>
          <mesh position={[0.42, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.13, 0.92, 32]} rotation={[0, 0, -Math.PI / 2]} />
            <meshStandardMaterial color="#0e7490" metalness={0.68} roughness={0.24} />
          </mesh>
          <mesh position={[0.88, 0, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.055, 32]} rotation={[0, 0, -Math.PI / 2]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
          </mesh>
          <mesh position={[0.94, 0, 0]}>
            <sphereGeometry args={[0.135, 28, 28]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.08} />
          </mesh>
          <mesh position={[0.25, -0.16, 0]}>
            <boxGeometry args={[0.34, 0.12, 0.32]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.32} />
          </mesh>
        </group>
        <Text position={[0, -0.19, 0.56]} fontSize={0.115} color="#dbeafe" anchorX="center">EĞİK ATIŞ DENEY DÜZENEĞİ</Text>
        <Text position={[0.62, 0.93, 0.12]} fontSize={0.12} color="#fbbf24" anchorX="center">{`${angleDeg}°`}</Text>
      </group>

      <Line
        points={trajectoryPoints}
        color="#38bdf8"
        lineWidth={3}
        dashed
        dashScale={40}
        dashSize={0.2}
        gapSize={0.1}
      />

      {isFired && (
        <group position={[currentX * scale + startX, currentY * scale - 1.2, 0]}>
          <mesh>
            <sphereGeometry args={[0.18, 24, 24]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#ea580c"
              emissiveIntensity={2.5}
              roughness={0.1}
            />
          </mesh>
          <pointLight color="#f59e0b" intensity={3} distance={3} />
        </group>
      )}

      <group position={[(xMax / 2) * scale + startX, yMax * scale - 1.2, 0]}>
        <mesh>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <Text
          position={[0, 0.35, 0]}
          fontSize={0.18}
          color="#fef08a"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#0f172a"
        >
          {`h_max: ${yMax.toFixed(1)} m`}
        </Text>
      </group>
    </group>
  )
}
