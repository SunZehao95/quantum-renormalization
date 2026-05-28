import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ─────────── Constants ─────────── */
const PARTICLE_COUNT = 5000
const COLORS = [
  new THREE.Color('#00E5FF'), // electric-cyan 60%
  new THREE.Color('#00E5FF'),
  new THREE.Color('#00E5FF'),
  new THREE.Color('#8B5CF6'), // plasma-violet 25%
  new THREE.Color('#8B5CF6'),
  new THREE.Color('#FFB800'), // core-gold 15%
]

/* ─────────── Particle Field ─────────── */
function ParticleField({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const pointsRef = useRef<THREE.Points>(null)
  const positionsRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3))
  const velocitiesRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3))
  const colorsRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3))
  const phasesRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT))

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const col = new Float32Array(PARTICLE_COUNT * 3)
    const vel = new Float32Array(PARTICLE_COUNT * 3)
    const pha = new Float32Array(PARTICLE_COUNT)

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = 15 * Math.cbrt(Math.random())
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)

      vel[i * 3] = (Math.random() - 0.5) * 0.005
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.005
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.005

      const color = COLORS[i % COLORS.length]
      col[i * 3] = color.r
      col[i * 3 + 1] = color.g
      col[i * 3 + 2] = color.b

      pha[i] = Math.random() * Math.PI * 2
    }

    positionsRef.current = pos
    velocitiesRef.current = vel
    colorsRef.current = col
    phasesRef.current = pha

    return { positions: pos, colors: col }
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    const pos = positionsRef.current
    const vel = velocitiesRef.current
    const pha = phasesRef.current
    const time = performance.now() * 0.001

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ix = i * 3
      const p = pha[i]

      // Perlin-like noise drift using sin/cos
      vel[ix] += Math.sin(time * 0.3 + p) * 0.00002
      vel[ix + 1] += Math.cos(time * 0.25 + p * 1.3) * 0.00002
      vel[ix + 2] += Math.sin(time * 0.2 + p * 0.7) * 0.00002

      // Dampening
      vel[ix] *= 0.999
      vel[ix + 1] *= 0.999
      vel[ix + 2] *= 0.999

      pos[ix] += vel[ix]
      pos[ix + 1] += vel[ix + 1]
      pos[ix + 2] += vel[ix + 2]

      // Wrap around
      const dist = Math.sqrt(pos[ix] ** 2 + pos[ix + 1] ** 2 + pos[ix + 2] ** 2)
      if (dist > 18) {
        pos[ix] *= 0.5
        pos[ix + 1] *= 0.5
        pos[ix + 2] *= 0.5
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true

    // Camera dolly zoom based on scroll
    const targetZ = 8 - scrollProgress.current * 6 // 8 -> 2
    const targetFov = 60 + scrollProgress.current * 30 // 60 -> 90
    const camera = pointsRef.current.parent?.parent as THREE.PerspectiveCamera
    if (camera && camera.isPerspectiveCamera) {
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, delta * 2)
      camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, delta * 2)
      camera.updateProjectionMatrix()
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute args={[positions, 3]}
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute args={[positions, 3]}
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        vertexColors
      />
    </points>
  )
}

/* ─────────── Central Electron Glow ─────────── */
function ElectronGlow({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const shader = useMemo(() => ({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#FFB800') },
      uIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vPosition;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        float fresnel = 1.0 - abs(dot(vNormal, viewDir));
        fresnel = pow(fresnel, 2.0);

        float pulse = 0.5 + 0.5 * sin(uTime * 2.0);
        float n = noise(vPosition.xy * 3.0 + uTime * 0.5) * 0.1;

        float radialDist = length(vPosition.xy);
        float core = 1.0 - smoothstep(0.0, 0.8, radialDist);
        float glow = exp(-radialDist * 3.0) * (0.8 + pulse * 0.2);

        vec3 color = mix(uColor, uColor * 1.5, fresnel + n);
        float alpha = (glow + fresnel * 0.3) * uIntensity;
        alpha = clamp(alpha, 0.0, 1.0);

        gl_FragColor = vec4(color * (1.0 + pulse * 0.2), alpha * 0.9);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [])

  useFrame((_, _delta) => {
    if (!materialRef.current || !meshRef.current) return
    const time = performance.now() * 0.001
    materialRef.current.uniforms.uTime.value = time

    // Breathing animation
    const baseScale = 1.0 + scrollProgress.current * 1.5 // 1.0 -> 2.5
    const breathe = Math.sin(time * 1.5) * 0.05
    const s = (baseScale + breathe) * 0.8
    meshRef.current.scale.setScalar(s)
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.8, 32, 32]} />
      <shaderMaterial ref={materialRef} {...shader} />
    </mesh>
  )
}

/* ─────────── Virtual Particle Pairs ─────────── */
function VirtualParticlePairs({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null)
  const PAIR_COUNT = 40

  const pairs = useMemo(() => {
    const data = []
    for (let i = 0; i < PAIR_COUNT; i++) {
      const r = 1.5 + Math.random() * 2.5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const axis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
      data.push({
        radius: r,
        theta,
        phi,
        axis,
        speed: 0.5 + Math.random() * 1.0,
        offset: Math.random() * Math.PI * 2,
        lifetime: 2 + Math.random() * 3,
      })
    }
    return data
  }, [])

  useFrame((_, _delta) => {
    if (!groupRef.current) return
    const time = performance.now() * 0.001

    groupRef.current.children.forEach((child, i) => {
      const pair = pairs[i]
      const t = time * pair.speed + pair.offset
      const angle = t % (Math.PI * 2)

      // Orbital motion around random axis
      const cosA = Math.cos(angle)
      const sinA = Math.sin(angle)

      // Rotation around arbitrary axis
      const pos = new THREE.Vector3(
        pair.radius * (Math.cos(pair.theta) * cosA - Math.sin(pair.theta) * Math.sin(pair.phi) * sinA),
        pair.radius * Math.sin(pair.phi) * cosA + pair.radius * Math.cos(pair.phi) * sinA * 0.3,
        pair.radius * Math.sin(pair.theta) * Math.cos(pair.phi) * cosA
      )

      child.position.copy(pos)

      // Fade in/out based on lifetime phase
      const lifePhase = (time * 0.3 + pair.offset) % pair.lifetime
      const fadeIn = Math.min(lifePhase / 0.5, 1)
      const fadeOut = lifePhase > pair.lifetime - 0.5
        ? (pair.lifetime - lifePhase) / 0.5
        : 1
      child.scale.setScalar(1 * Math.min(fadeIn, fadeOut))
    })

    // Adjust count based on scroll
    const targetCount = Math.floor(PAIR_COUNT + scrollProgress.current * 40)
    groupRef.current.children.forEach((child, i) => {
      child.visible = i < targetCount
    })
  })

  return (
    <group ref={groupRef}>
      {pairs.map((_, i) => (
        <group key={i}>
          {/* Electron */}
          <mesh>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color="#00E5FF" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
          </mesh>
          {/* Positron */}
          <mesh position={[0.15, 0, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshBasicMaterial color="#FF2D78" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ─────────── Electric Field Lines ─────────── */
function FieldLines({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const linesRef = useRef<THREE.Group>(null)
  const LINE_COUNT = 24

  const lines = useMemo(() => {
    const data = []
    for (let i = 0; i < LINE_COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / LINE_COUNT)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const points = []
      for (let j = 0; j < 20; j++) {
        const r = 0.8 + j * 0.2
        const wobble = Math.sin(j * 0.5) * 0.1
        points.push(
          r * Math.sin(phi) * Math.cos(theta + wobble),
          r * Math.cos(phi) + wobble,
          r * Math.sin(phi) * Math.sin(theta + wobble)
        )
      }
      data.push(new Float32Array(points))
    }
    return data
  }, [])

  useFrame((_, _delta) => {
    if (!linesRef.current) return
    const time = performance.now() * 0.001

    linesRef.current.children.forEach((child, i) => {
      const line = child as THREE.Line
      if (line.material) {
        const mat = line.material as THREE.LineBasicMaterial
        const pulse = 0.25 + Math.sin(time * 3.0 + i * 0.5) * 0.1
        const scrollBoost = scrollProgress.current * 0.25
        mat.opacity = Math.max(0.1, pulse + scrollBoost)
      }
    })

    // Adjust visibility based on scroll
    const targetCount = Math.floor(LINE_COUNT * (0.5 + scrollProgress.current * 0.5))
    linesRef.current.children.forEach((child, i) => {
      child.visible = i < targetCount
    })
  })

  return (
    <group ref={linesRef}>
      {lines.map((points, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[points, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color="#00E5FF"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
          />
        </line>
      ))}
    </group>
  )
}

/* ─────────── Scene Wrapper ─────────── */
function Scene({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  return (
    <>
      <ambientLight intensity={0.1} />
      <ParticleField scrollProgress={scrollProgress} />
      <ElectronGlow scrollProgress={scrollProgress} />
      <VirtualParticlePairs scrollProgress={scrollProgress} />
      <FieldLines scrollProgress={scrollProgress} />
    </>
  )
}

/* ─────────── Main Export ─────────── */
export default function HeroScene({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={Math.min(window.devicePixelRatio, 2)}
      >
        <Scene scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  )
}
