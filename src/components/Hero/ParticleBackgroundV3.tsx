import { useRef, useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface VortexLayerConfig {
  pathData: string
  hexColor: string
  layerOpacity: number
  blurAmount: number
}

// 5 шарів вихору з Figma
const LAYERS_CONFIG: VortexLayerConfig[] = [
  {
    pathData:
      'M-6 481.342C18.3333 465.047 76.5 431.892 114.5 429.636C162 426.815 178 442.327 214 429.636C250 416.944 269.5 362.417 312.5 342.675C355.5 322.932 388 331.393 410.5 324.342C433 317.291 451.5 324.342 464.5 324.342C477.5 324.342 518 338.914 525.5 362.417C533 385.92 549.5 481.342 579 481.342C608.5 481.342 634.5 458.779 658 470.061C681.5 481.342 709.5 561.252 754.5 558.432C824 554.076 925 188.024 1018.5 79.9101C1063.11 28.3277 1120.61 14.7283 1163.5 18.3324C1253 25.8527 1358.5 127.857 1404.5 136.318C1450.5 144.779 1479 213.408 1531 217.638C1583 221.869 1607 306.95 1631 277.806',
    hexColor: '#FFB0A6',
    layerOpacity: 1.0,
    blurAmount: 157
  },
  {
    pathData:
      'M-6 481.342C18.3333 465.047 76.5 431.892 114.5 429.636C162 426.815 178 442.327 214 429.636C250 416.944 269.5 362.417 312.5 342.675C355.5 322.932 388 331.393 410.5 324.342C433 317.291 451.5 324.342 464.5 324.342C477.5 324.342 518 338.914 525.5 362.417C533 385.92 549.5 481.342 579 481.342C608.5 481.342 634.5 458.779 658 470.061C681.5 481.342 709.5 561.252 754.5 558.432C824 554.076 925 188.024 1018.5 79.9101C1063.11 28.3277 1120.61 14.7283 1163.5 18.3324C1253 25.8527 1358.5 127.857 1404.5 136.318C1450.5 144.779 1479 213.408 1531 217.638C1583 221.869 1607 306.95 1631 277.806',
    hexColor: '#FFB0A6',
    layerOpacity: 0.6,
    blurAmount: 17
  },
  {
    pathData:
      'M-6 481.342C18.3333 465.047 76.5 431.892 114.5 429.636C162 426.815 178 442.327 214 429.636C250 416.944 269.5 362.417 312.5 342.675C355.5 322.932 388 331.393 410.5 324.342C433 317.291 451.5 324.342 464.5 324.342C477.5 324.342 518 338.914 525.5 362.417C533 385.92 549.5 481.342 579 481.342C608.5 481.342 634.5 458.779 658 470.061C681.5 481.342 709.5 561.252 754.5 558.432C824 554.076 925 188.024 1018.5 79.9101C1063.11 28.3277 1120.61 14.7283 1163.5 18.3324C1253 25.8527 1358.5 127.857 1404.5 136.318C1450.5 144.779 1479 213.408 1531 217.638C1583 221.869 1607 306.95 1631 277.806',
    hexColor: '#FFB0A6',
    layerOpacity: 0.2,
    blurAmount: 32
  },
  {
    pathData:
      'M-23 223.279C-19.5 207.453 3.1 173.452 65.5 164.051C143.5 152.3 168.5 169.222 191 175.803C213.5 182.383 221.5 199.306 258 202.126C294.5 204.946 336 124.096 372.5 134.907C409 145.719 456.5 149.479 476 175.803C495.5 202.126 601.5 230.8 622.5 257.124C643.5 283.447 678.5 320.112 712 334.684C745.5 349.256 789 357.247 808.5 357.247C824.1 357.247 861.667 342.205 878.5 334.684',
    hexColor: '#BF7EEB',
    layerOpacity: 1.0,
    blurAmount: 57
  },
  {
    pathData:
      'M-23 148.884C-19.5 133.058 3.1 99.0574 65.5 89.6561C143.5 77.9046 168.5 94.8268 191 101.408C213.5 107.989 221.5 124.911 258 127.731C294.5 130.552 336 49.701 372.5 60.5124C409 71.3238 456.5 75.0842 476 101.408C495.5 127.731 601.5 156.405 622.5 182.729C643.5 209.052 678.5 245.717 712 260.289C745.5 274.861 789 282.852 808.5 282.852C824.1 282.852 861.667 267.81 878.5 260.289',
    hexColor: '#BF7EEB',
    layerOpacity: 1.0,
    blurAmount: 17
  }
]

// Парсинг SVG path в масив 3D точок
function parseSVGPath (pathString: string): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const commands = pathString.match(/[MC][^MC]*/g) || []

  let currentX = 0
  let currentY = 0

  commands.forEach(cmd => {
    const type = cmd[0]
    const coords = cmd
      .slice(1)
      .trim()
      .split(/[\s,]+/)
      .map(Number)

    if (type === 'M') {
      currentX = coords[0]
      currentY = coords[1]
      points.push(new THREE.Vector3(currentX, currentY, 0))
    } else if (type === 'C') {
      for (let i = 0; i < coords.length; i += 6) {
        const x1 = coords[i],
          y1 = coords[i + 1]
        const x2 = coords[i + 2],
          y2 = coords[i + 3]
        const x = coords[i + 4],
          y = coords[i + 5]

        const steps = 25
        for (let t = 0; t <= 1; t += 1 / steps) {
          const t2 = t * t
          const t3 = t2 * t
          const mt = 1 - t
          const mt2 = mt * mt
          const mt3 = mt2 * mt

          const px =
            mt3 * currentX + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t3 * x
          const py =
            mt3 * currentY + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t3 * y

          points.push(new THREE.Vector3(px, py, 0))
        }

        currentX = x
        currentY = y
      }
    }
  })

  return points
}

// координати з Figma в 3D
function normalizeCoordinates (
  points: THREE.Vector3[],
  figmaWidth: number,
  figmaHeight: number,
  viewportHeight: number,
  viewportWidth: number,
  scale: number
): THREE.Vector3[] {
  const yCoords = points.map(p => p.y)
  const xCoords = points.map(p => p.x)
  const minY = Math.min(...yCoords)
  const maxY = Math.max(...yCoords)
  const minX = Math.min(...xCoords)
  const maxX = Math.max(...xCoords)
  const vortexHeight = maxY - minY
  const vortexWidth = maxX - minX

  // scale для адаптивного розміру (65% висоти, 85% ширини)
  const desiredHeightInUnits = (viewportHeight / 100) * 0.65
  const heightBasedScale = vortexHeight / desiredHeightInUnits

  const desiredWidthInUnits = (viewportWidth / 100) * 0.85
  const widthBasedScale = vortexWidth / desiredWidthInUnits

  // найбільший scale щоб вміститися в обох вимірах
  const finalScale = Math.max(scale, heightBasedScale, widthBasedScale)

  return points.map(p => {
    const x = (p.x - figmaWidth / 2) / finalScale
    const y = -(p.y - figmaHeight / 2) / finalScale
    return new THREE.Vector3(x, y, 0)
  })
}

function hexToRgb (hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? [
        parseInt(result[1], 16) / 255,
        parseInt(result[2], 16) / 255,
        parseInt(result[3], 16) / 255
      ]
    : [1, 1, 1]
}

interface ParticleData {
  positions: Float32Array
  colors: Float32Array
  sizes: Float32Array
  velocities: Float32Array
  originalPositions: Float32Array
  opacities: Float32Array
  count: number
}

// асинхронна генерація частинок для уникнення блокування UI
function generateParticlesAsync (
  viewportHeight: number,
  viewportWidth: number,
  callback: (data: ParticleData) => void
) {
  const generate = () => {
    const allPositions: number[] = []
    const allColors: number[] = []
    const allSizes: number[] = []
    const allVelocities: number[] = []
    const allOriginalPositions: number[] = []
    const allOpacities: number[] = []

    for (let idx = 0; idx < LAYERS_CONFIG.length; idx++) {
      const config = LAYERS_CONFIG[idx]
      const rawPoints = parseSVGPath(config.pathData)
      const normalizedPoints = normalizeCoordinates(
        rawPoints,
        1440,
        800,
        viewportHeight,
        viewportWidth,
        130
      )

      const [r, g, b] = hexToRgb(config.hexColor)

      const strokeWidth = 3.0
      const layersCount = Math.max(5, Math.floor(config.blurAmount / 15))
      const density = 0.7

      // частинки вздовж кривої
      for (let ptIdx = 0; ptIdx < normalizedPoints.length; ptIdx++) {
        const point = normalizedPoints[ptIdx]

        for (let i = 0; i < layersCount; i++) {
          const layerPosition = i / (layersCount - 1) - 0.5
          const distance = Math.abs(layerPosition) * 2

          const densityAtDistance = 1.0 - distance * distance * 0.05
          if (Math.random() > densityAtDistance * density) continue

          const spreadRadius =
            layerPosition * strokeWidth + (Math.random() - 0.5) * 0.3
          const spreadAngle = Math.random() * Math.PI * 2

          const x = point.x + Math.cos(spreadAngle) * spreadRadius
          const y = point.y + Math.sin(spreadAngle) * spreadRadius
          const z = (Math.random() - 0.5) * 0.2

          allPositions.push(x, y, z)
          allOriginalPositions.push(x, y, z)

          const colorVar = (Math.random() - 0.5) * 0.1
          allColors.push(
            Math.min(1, r + colorVar),
            Math.min(1, g + colorVar),
            Math.min(1, b + colorVar)
          )

          const sizeAtDistance = 1.0 - distance * 0.2
          const baseSize = (0.04 + Math.random() * 0.06) * sizeAtDistance
          allSizes.push(baseSize)

          allVelocities.push(
            (Math.random() - 0.5) * 0.0002,
            (Math.random() - 0.5) * 0.0002,
            (Math.random() - 0.5) * 0.0001
          )

          allOpacities.push(config.layerOpacity)
        }
      }
    }

    callback({
      positions: new Float32Array(allPositions),
      colors: new Float32Array(allColors),
      sizes: new Float32Array(allSizes),
      velocities: new Float32Array(allVelocities),
      originalPositions: new Float32Array(allOriginalPositions),
      opacities: new Float32Array(allOpacities),
      count: allPositions.length / 3
    })
  }

  // для генерації в idle time браузера
  if ('requestIdleCallback' in window) {
    requestIdleCallback(generate)
  } else {
    setTimeout(generate, 0)
  }
}

export function ParticleBackgroundV3 () {
  const particlesRef = useRef<THREE.Points>(null!)
  const { size } = useThree()
  const mouse = useRef({ x: 0, y: 0 })

  const [particles, setParticles] = useState<ParticleData | null>(null)

  // генерація частинок один раз при mount (не перегенеруємо на resize)
  useEffect(() => {
    generateParticlesAsync(size.height, size.width, data => {
      setParticles(data)
    })
  }, [])

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouse.current.x = (event.clientX / size.width) * 2 - 1
      mouse.current.y = -(event.clientY / size.height) * 2 + 1
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [size])

  // Animation loop: постійна динаміка + mouse interaction
  useFrame(state => {
    if (!particlesRef.current || !particles) return

    const positions = particlesRef.current.geometry.attributes.position
      .array as Float32Array
    const time = state.clock.getElapsedTime()

    if (particlesRef.current.material instanceof THREE.ShaderMaterial) {
      particlesRef.current.material.uniforms.time.value = time
    }

    const mouseX = mouse.current.x * 9
    const mouseY = mouse.current.y * 5

    const count = particles.count
    const velocities = particles.velocities
    const origPositions = particles.originalPositions

    for (let i = 0; i < count; i++) {
      const i3 = i * 3

      const origX = origPositions[i3]
      const origY = origPositions[i3 + 1]
      const origZ = origPositions[i3 + 2]

      // Хвильова анімація для постійної динаміки
      const waveSpeed = time * 0.3
      const waveFrequency = i * 0.002
      const waveAmplitude = 0.15

      const horizontalWave = Math.sin(waveSpeed + waveFrequency) * waveAmplitude
      const verticalWave =
        Math.cos(waveSpeed * 0.8 + waveFrequency * 1.5) * waveAmplitude * 0.7

      positions[i3] += velocities[i3] + horizontalWave * 0.001
      positions[i3 + 1] += velocities[i3 + 1] + verticalWave * 0.001

      positions[i3 + 2] = origZ + Math.sin(time * 0.2 + i * 0.01) * 0.1

      // Легке обертання навколо центру
      const centerX = 0
      const centerY = 0
      const toCenter = {
        x: positions[i3] - centerX,
        y: positions[i3 + 1] - centerY
      }
      const distFromCenter = Math.sqrt(
        toCenter.x * toCenter.x + toCenter.y * toCenter.y
      )

      if (distFromCenter > 0.1) {
        const rotationSpeed = 0.0002 * (1.0 + distFromCenter * 0.1)
        const angle = rotationSpeed
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)

        const rotatedX = toCenter.x * cos - toCenter.y * sin
        const rotatedY = toCenter.x * sin + toCenter.y * cos

        positions[i3] = centerX + rotatedX
        positions[i3 + 1] = centerY + rotatedY
      }

      // Повернення до оригінальної позиції (spring effect)
      const dx = origX - positions[i3]
      const dy = origY - positions[i3 + 1]
      positions[i3] += dx * 0.004
      positions[i3 + 1] += dy * 0.004

      // Mouse repulsion effect
      const distX = positions[i3] - mouseX
      const distY = positions[i3 + 1] - mouseY
      const distSq = distX * distX + distY * distY
      const forceRadiusSq = 9.0

      if (distSq < forceRadiusSq && distSq > 0.01) {
        const distance = Math.sqrt(distSq)
        const force = (3.0 - distance) / 3.0
        const smoothForce = force * force

        positions[i3] += distX * smoothForce * 0.04
        positions[i3 + 1] += distY * smoothForce * 0.04
      }
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true
  })

  if (!particles) return null

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach='attributes-position'
          count={particles.count}
          args={[particles.positions, 3]}
        />
        <bufferAttribute
          attach='attributes-color'
          count={particles.count}
          args={[particles.colors, 3]}
        />
        <bufferAttribute
          attach='attributes-customSize'
          count={particles.count}
          args={[particles.sizes, 1]}
        />
        <bufferAttribute
          attach='attributes-customOpacity'
          count={particles.count}
          args={[particles.opacities, 1]}
        />
      </bufferGeometry>
      <shaderMaterial
        uniforms={{
          time: { value: 0 }
        }}
        vertexShader={`
          attribute float customSize;
          attribute vec3 color;
          attribute float customOpacity;
          varying vec3 vColor;
          varying float vSize;
          varying float vOpacity;
          
          void main() {
            vColor = color;
            vSize = customSize;
            vOpacity = customOpacity;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = clamp(customSize * 700.0 / -mvPosition.z, 1.0, 6.0);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          varying vec3 vColor;
          varying float vSize;
          varying float vOpacity;
          
          void main() {
            vec2 center = gl_PointCoord - vec2(0.5);
            float dist = length(center);
            
            if (dist > 0.5) discard;
            
            float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
            alpha = pow(alpha, 1.5);
            alpha *= vOpacity;
            alpha *= 0.9;
            
            float glow = 1.0 - smoothstep(0.0, 0.3, dist);
            vec3 finalColor = vColor * (1.0 + glow * 0.6);
            
            gl_FragColor = vec4(finalColor, alpha);
          }
        `}
        transparent={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}
