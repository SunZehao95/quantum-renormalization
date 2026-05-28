import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PREVIEW_PARTICLE_COUNT = 2000

function PreviewParticles() {
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PREVIEW_PARTICLE_COUNT * 3)
    const col = new Float32Array(PREVIEW_PARTICLE_COUNT * 3)
    const palette = [
      new THREE.Color('#00E5FF'),
      new THREE.Color('#00E5FF'),
      new THREE.Color('#00E5FF'),
      new THREE.Color('#8B5CF6'),
      new THREE.Color('#8B5CF6'),
      new THREE.Color('#FFB800'),
    ]

    for (let i = 0; i < PREVIEW_PARTICLE_COUNT; i++) {
      const r = 12 * Math.cbrt(Math.random())
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
      const c = palette[i % palette.length]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [])

  useFrame(() => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += 0.0005
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} vertexColors />
    </points>
  )
}

function PreviewElectronGlow() {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)

  const shader = useMemo(() => ({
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

      void main() {
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        float fresnel = 1.0 - abs(dot(vNormal, viewDir));
        fresnel = pow(fresnel, 2.0);
        float pulse = 0.5 + 0.5 * sin(uTime * 2.0);
        float radialDist = length(vPosition.xy);
        float glow = exp(-radialDist * 3.0) * (0.8 + pulse * 0.2);
        vec3 color = mix(uColor, uColor * 1.5, fresnel);
        float alpha = glow * 0.9;
        gl_FragColor = vec4(color * (1.0 + pulse * 0.2), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [])

  useFrame(() => {
    if (!materialRef.current || !meshRef.current) return
    materialRef.current.uniforms.uTime.value = performance.now() * 0.001
    const breathe = Math.sin(performance.now() * 0.0015) * 0.05
    meshRef.current.scale.setScalar(0.6 + breathe)
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.8, 32, 32]} />
      <shaderMaterial ref={materialRef} {...shader} />
    </mesh>
  )
}

function PreviewCameraOrbit() {
  useFrame(({ camera }) => {
    const time = performance.now() * 0.001
    camera.position.x = Math.sin(time * 0.3) * 4
    camera.position.z = Math.cos(time * 0.3) * 4
    camera.lookAt(0, 0, 0)
  })
  return null
}

function PreviewFieldLines() {
  const linesRef = useRef<THREE.Group>(null)
  const LINE_COUNT = 12

  const lines = useMemo(() => {
    const data = []
    for (let i = 0; i < LINE_COUNT; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / LINE_COUNT)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const points = []
      for (let j = 0; j < 15; j++) {
        const r = 0.6 + j * 0.25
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

  useFrame(() => {
    if (!linesRef.current) return
    const time = performance.now() * 0.001
    linesRef.current.children.forEach((child, i) => {
      const line = child as THREE.Line
      if (line.material) {
        const mat = line.material as THREE.LineBasicMaterial
        mat.opacity = 0.15 + Math.sin(time * 3.0 + i * 0.5) * 0.1
      }
    })
  })

  return (
    <group ref={linesRef}>
      {lines.map((points, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[points, 3]} />
          </bufferGeometry>
          <lineBasicMaterial color="#00E5FF" transparent opacity={0.2} blending={THREE.AdditiveBlending} />
        </line>
      ))}
    </group>
  )
}

function PreviewVirtualPairs() {
  const groupRef = useRef<THREE.Group>(null)
  const PAIR_COUNT = 20

  const pairs = useMemo(() => {
    return Array.from({ length: PAIR_COUNT }, () => ({
      radius: 1.2 + Math.random() * 2.5,
      theta: Math.random() * Math.PI * 2,
      phi: Math.acos(2 * Math.random() - 1),
      speed: 0.5 + Math.random() * 1.0,
      offset: Math.random() * Math.PI * 2,
    }))
  }, [])

  useFrame(() => {
    if (!groupRef.current) return
    const time = performance.now() * 0.001
    groupRef.current.children.forEach((child, i) => {
      const pair = pairs[i]
      const t = time * pair.speed + pair.offset
      const angle = t % (Math.PI * 2)
      const pos = new THREE.Vector3(
        pair.radius * Math.cos(angle) * Math.sin(pair.phi),
        pair.radius * Math.cos(pair.phi) + Math.sin(angle) * 0.3,
        pair.radius * Math.sin(angle) * Math.sin(pair.phi)
      )
      child.position.copy(pos)
    })
  })

  return (
    <group ref={groupRef}>
      {pairs.map((_, i) => (
        <group key={i}>
          <mesh>
            <sphereGeometry args={[0.06, 6, 6]} />
            <meshBasicMaterial color="#00E5FF" transparent opacity={0.7} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh position={[0.1, 0, 0]}>
            <sphereGeometry args={[0.06, 6, 6]} />
            <meshBasicMaterial color="#FF2D78" transparent opacity={0.7} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function SimulationPreview() {
  return (
    <div className="w-full h-full" style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(0, 229, 255, 0.1)' }}>
      <Canvas
        camera={{ position: [0, 0, 4], fov: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        dpr={Math.min(window.devicePixelRatio, 2)}
      >
        <ambientLight intensity={0.1} />
        <PreviewParticles />
        <PreviewElectronGlow />
        <PreviewVirtualPairs />
        <PreviewFieldLines />
        <PreviewCameraOrbit />
      </Canvas>
    </div>
  )
}
