import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

/* ═══════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════ */
const PARTICLE_COUNT = 150
const FIELD_LINE_COUNT = 32
const STAR_COUNT = 2000
const ALPHA_0 = 1 / 137.036
const M_E = 1.0

/* ═══════════════════════════════════════════
   Physics: effective charge (running coupling)
   ═══════════════════════════════════════════ */
export function calculateAlphaEff(distance: number): number {
  const logTerm = Math.log(1 / (M_E * distance))
  const denominator = 1 - (2 * ALPHA_0 / (3 * Math.PI)) * logTerm
  const clampedDenominator = Math.max(denominator, 0.08)
  return ALPHA_0 / clampedDenominator
}

export function calculateEffectiveCharge(distance: number): number {
  const alphaEff = calculateAlphaEff(distance)
  return alphaEff / ALPHA_0
}

export function distanceToEnergy(distance: number): number {
  const rMeters = distance * 2.818e-15
  const eV = 1.973e-7 / rMeters
  return eV
}

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
export interface SimulationState {
  mode: number
  distance: number
  timeScale: number
  particleCount: number
  fieldLineCount: number
  showBareCharge: boolean
  showProbeRing: boolean
  isScanning: boolean
  scanProgress: number
  effectiveCharge: number
  slowMotion: boolean
}

interface SimulationCanvasProps {
  state: SimulationState
  onDistanceChange: (d: number) => void
  onScanProgress: (p: number) => void
}

/* ═══════════════════════════════════════════
   Central Electron — Custom Shader
   ═══════════════════════════════════════════ */
function CentralElectron({ showBareCharge }: { showBareCharge: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const haloRef = useRef<THREE.Mesh>(null)
  const haloMatRef = useRef<THREE.ShaderMaterial>(null)

  const coreShader = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#FFB800') },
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
        varying vec3 vNormal;
        varying vec3 vPosition;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        void main() {
          vec3 viewDir = vec3(0.0, 0.0, 1.0);
          float fresnel = 1.0 - abs(dot(vNormal, viewDir));
          fresnel = pow(fresnel, 3.0);

          float pulse = sin(uTime * 2.0) * 0.3 + 0.7;
          float n = noise(vPosition.xy * 4.0 + uTime * 0.5) * 0.08;

          float radialDist = length(vPosition.xy);
          float core = 1.0 - smoothstep(0.0, 0.5, radialDist);

          vec3 color = mix(uColor, uColor * 1.8, fresnel + n);
          float alpha = core * 0.95 + fresnel * 0.6;
          alpha *= pulse;

          gl_FragColor = vec4(color * (1.0 + pulse * 0.15), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
    []
  )

  const haloShader = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#FFB800') },
        uIntensity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec3 vPosition;

        void main() {
          float radialDist = length(vPosition) / 1.2;
          float falloff = exp(-radialDist * radialDist * 3.0);
          float pulse = sin(uTime * 1.2) * 0.15 + 1.0;
          float alpha = falloff * 0.4 * pulse * uIntensity;
          gl_FragColor = vec4(uColor * (1.0 + falloff * 0.5), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    }),
    []
  )

  useFrame(() => {
    const time = performance.now() * 0.001
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = time
    }
    if (haloMatRef.current) {
      haloMatRef.current.uniforms.uTime.value = time
    }
    if (haloRef.current) {
      const breathe = Math.sin(time * 1.2) * 0.075
      haloRef.current.scale.setScalar(1.0 + breathe)
    }
  })

  return (
    <group>
      <mesh ref={meshRef} visible={showBareCharge}>
        <sphereGeometry args={[0.5, 64, 64]} />
        <shaderMaterial ref={materialRef} {...coreShader} />
      </mesh>
      <mesh ref={haloRef}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <shaderMaterial ref={haloMatRef} {...haloShader} />
      </mesh>
    </group>
  )
}

/* ═══════════════════════════════════════════
   Virtual Particle Pairs
   ═══════════════════════════════════════════ */
function VirtualParticles({
  count,
  distance,
  timeScale,
}: {
  count: number
  distance: number
  timeScale: number
}) {
  const groupRef = useRef<THREE.Group>(null)

  const pairsData = useMemo(() => {
    const data = []
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const r = 1.2 + (Math.random() * 0.6 + Math.random() * 0.6 + Math.random() * 0.6) * 1.8
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      data.push({
        baseRadius: Math.min(r, 5.0),
        theta,
        phi,
        axis: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(),
        speed: 0.5 + Math.random() * 1.5,
        offset: Math.random() * Math.PI * 2,
        lifetime: 2.0 + Math.random() * 3.0,
        frequency: 3.0 + Math.random() * 3.0,
      })
    }
    return data
  }, [])

  useFrame(() => {
    if (!groupRef.current) return
    const time = performance.now() * 0.001
    const ts = timeScale

    groupRef.current.children.forEach((child, i) => {
      if (i >= count) {
        child.visible = false
        return
      }
      const pair = pairsData[i]
      const lifePhase = ((time * ts * 0.3 + pair.offset) % pair.lifetime) / pair.lifetime
      const fadeIn = Math.min(lifePhase * 5, 1)
      const fadeOut = lifePhase > 0.8 ? (1 - lifePhase) / 0.2 : 1
      const opacity = fadeIn * fadeOut

      const particleDist = pair.baseRadius
      const distRatio = distance / particleDist
      const visibility = distRatio > 0.5 && distRatio < 3.0 ? 1.0 : Math.max(0, 1.0 - Math.abs(distRatio - 1.5) * 0.5)

      child.visible = opacity > 0.01 && visibility > 0.1
      if (!child.visible) return

      const t = time * pair.speed * ts + pair.offset
      const angle = t % (Math.PI * 2)

      const pos = new THREE.Vector3(
        pair.baseRadius * Math.sin(pair.phi) * Math.cos(pair.theta + angle),
        pair.baseRadius * Math.cos(pair.phi) + Math.sin(angle * pair.speed) * 0.2,
        pair.baseRadius * Math.sin(pair.phi) * Math.sin(pair.theta + angle)
      )
      child.position.copy(pos)

      const separation = (Math.sin(t * pair.frequency) * 0.5 + 0.5) * 0.25

      const pairGroup = child as THREE.Group
      pairGroup.children.forEach((sphere, j) => {
        const mesh = sphere as THREE.Mesh
        const mat = mesh.material as THREE.MeshBasicMaterial
        mat.opacity = opacity * visibility * 0.85
        if (j === 0) {
          mesh.position.set(-separation, 0, 0)
        } else {
          mesh.position.set(separation, 0, 0)
        }
      })
    })
  })

  return (
    <group ref={groupRef}>
      {pairsData.map((_, i) => (
        <group key={i}>
          <mesh>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial
              color="#00E5FF"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshBasicMaterial
              color="#FF2D78"
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ═══════════════════════════════════════════
   Electric Field Lines
   ═══════════════════════════════════════════ */
function FieldLines({
  count,
  effectiveCharge,
}: {
  count: number
  effectiveCharge: number
}) {
  const linesRef = useRef<THREE.Group>(null)

  const lineGeometries = useMemo(() => {
    const geoms: THREE.BufferGeometry[] = []
    const goldenRatio = (1 + Math.sqrt(5)) / 2
    for (let i = 0; i < FIELD_LINE_COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / FIELD_LINE_COUNT)
      const theta = Math.PI * 2 * i / goldenRatio

      const points: THREE.Vector3[] = []
      const lineLength = 4.0 + effectiveCharge * 2.0
      for (let j = 0; j < 30; j++) {
        const t = j / 29
        const r = 0.6 + t * lineLength
        const wobble = Math.sin(t * Math.PI * 2) * 0.15 * t
        points.push(
          new THREE.Vector3(
            r * Math.sin(phi) * Math.cos(theta + wobble),
            r * Math.cos(phi) + wobble * 0.5,
            r * Math.sin(phi) * Math.sin(theta + wobble)
          )
        )
      }
      const curve = new THREE.CatmullRomCurve3(points)
      geoms.push(new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)))
    }
    return geoms
  }, [])

  useFrame(() => {
    if (!linesRef.current) return
    const time = performance.now() * 0.001

    linesRef.current.children.forEach((child, i) => {
      if (i >= count) {
        child.visible = false
        return
      }
      const line = child as THREE.Line
      const mat = line.material as THREE.LineBasicMaterial
      const waveIntensity = Math.sin(time * 6.0 - i * 0.3) * 0.5 + 0.5
      const baseOpacity = 0.15 + Math.min(effectiveCharge - 1.0, 1.0) * 0.2
      mat.opacity = baseOpacity + waveIntensity * 0.15
      child.visible = true
    })
  })

  return (
    <group ref={linesRef}>
      {lineGeometries.map((geometry, i) => (
        <primitive
          key={i}
          object={new THREE.Line(
            geometry,
            new THREE.LineBasicMaterial({
              color: '#00E5FF',
              transparent: true,
              opacity: 0.2,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          )}
        />
      ))}
    </group>
  )
}

/* ═══════════════════════════════════════════
   Distance Probe Ring
   ═══════════════════════════════════════════ */
function ProbeRing({
  distance,
  visible,
}: {
  distance: number
  visible: boolean
}) {
  const ringRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.MeshBasicMaterial>(null)

  const radius = 0.8 + (Math.min(Math.max(distance, 1), 100) / 100) * 5.2

  useFrame(() => {
    if (!ringRef.current || !visible) return
    ringRef.current.rotation.z += 0.005
    ringRef.current.rotation.x = Math.PI / 2 + 0.1

    if (materialRef.current) {
      const time = performance.now() * 0.001
      const pulse = Math.sin(time * 1.5) * 0.1 + 0.3
      materialRef.current.opacity = pulse
    }
  })

  if (!visible) return null

  return (
    <mesh ref={ringRef}>
      <torusGeometry args={[radius, 0.015, 16, 64]} />
      <meshBasicMaterial
        ref={materialRef}
        color="#00E5FF"
        transparent
        opacity={0.3}
        wireframe
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  )
}

/* ═══════════════════════════════════════════
   Background Starfield
   ═══════════════════════════════════════════ */
function Starfield() {
  const pointsRef = useRef<THREE.Points>(null)

  const positions = useMemo(() => {
    const pos = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 30 + Math.random() * 20
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
    }
    return pos
  }, [])

  useFrame(() => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0002
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.02}
        color="#8A9BB3"
        transparent
        opacity={0.4}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

/* ═══════════════════════════════════════════
   Camera Controller
   ═══════════════════════════════════════════ */
function CameraController({
  mode,
  distance,
}: {
  mode: number
  distance: number
}) {
  const { camera } = useThree()

  useFrame((_, delta) => {
    if (mode === 0 || mode === 1) {
      const targetZ = 1.5 + Math.min(distance, 100) * 0.06
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, delta * 2)
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, delta * 2)
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.5, delta * 2)
      camera.lookAt(0, 0, 0)
    }
  })

  return null
}

/* ═══════════════════════════════════════════
   Scan Animation Controller
   ═══════════════════════════════════════════ */
function ScanController({
  isScanning,
  onProgress,
  onDistanceChange,
}: {
  isScanning: boolean
  onProgress: (p: number) => void
  onDistanceChange: (d: number) => void
}) {
  const scanState = useRef({ startTime: 0, duration: 12 })

  useFrame(() => {
    if (!isScanning) {
      scanState.current.startTime = performance.now() * 0.001
      return
    }
    const elapsed = performance.now() * 0.001 - scanState.current.startTime
    const progress = Math.min(elapsed / scanState.current.duration, 1.0)
    const distance = 100 / (1 + progress * 99)
    onDistanceChange(distance)
    onProgress(progress)
  })

  return null
}

/* ═══════════════════════════════════════════
   Scene Content
   ═══════════════════════════════════════════ */
function SceneContent({
  state,
  onDistanceChange,
  onScanProgress,
}: {
  state: SimulationState
  onDistanceChange: (d: number) => void
  onScanProgress: (p: number) => void
}) {
  return (
    <>
      <ambientLight color="#1a2040" intensity={0.4} />
      <pointLight color="#FFB800" intensity={2.0} distance={10} position={[0, 0, 0]} />
      <pointLight color="#00E5FF" intensity={0.8} distance={15} position={[3, 2, 3]} />
      <pointLight color="#8B5CF6" intensity={0.5} distance={12} position={[-3, -1, 2]} />

      <Starfield />
      <CentralElectron showBareCharge={state.showBareCharge} />
      <VirtualParticles
        count={state.particleCount}
        distance={state.distance}
        timeScale={state.slowMotion ? 0.2 : state.timeScale}
      />
      <FieldLines
        count={state.fieldLineCount}
        effectiveCharge={state.effectiveCharge}
      />
      <ProbeRing
        distance={state.distance}
        visible={state.mode === 0 || state.mode === 1 || state.showProbeRing}
      />
      <CameraController mode={state.mode} distance={state.distance} />

      {state.mode === 2 && (
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={1.5}
          maxDistance={15}
          target={[0, 0, 0]}
        />
      )}

      {state.mode === 1 && (
        <ScanController
          isScanning={state.isScanning}
          onProgress={onScanProgress}
          onDistanceChange={onDistanceChange}
        />
      )}

      <EffectComposer>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.7}
          luminanceSmoothing={0.5}
          mipmapBlur
        />
      </EffectComposer>
    </>
  )
}

/* ═══════════════════════════════════════════
   Main Simulation Canvas
   ═══════════════════════════════════════════ */
export default function SimulationCanvas({
  state,
  onDistanceChange,
  onScanProgress,
}: SimulationCanvasProps) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        background: '#080B14',
      }}
    >
      <Canvas
        camera={{ position: [0, 1.5, 6], fov: 55 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        dpr={Math.min(window.devicePixelRatio, 2)}
        style={{ background: '#080B14' }}
      >
        <SceneContent
          state={state}
          onDistanceChange={onDistanceChange}
          onScanProgress={onScanProgress}
        />
      </Canvas>
    </div>
  )
}
