import { useMemo } from 'react'
import * as THREE from 'three'

function CylinderBetween({ start, end, radius = 0.025, color = '#c69a4b' }) {
  const data = useMemo(() => {
    const a = new THREE.Vector3(...start)
    const b = new THREE.Vector3(...end)
    const mid = a.clone().add(b).multiplyScalar(0.5)
    const dir = b.clone().sub(a)
    const length = dir.length()
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    return { mid, quat, length }
  }, [start, end])

  return (
    <mesh castShadow receiveShadow position={data.mid} quaternion={data.quat}>
      <cylinderGeometry args={[radius, radius, data.length, 12]} />
      <meshStandardMaterial color={color} metalness={0.78} roughness={0.33} />
    </mesh>
  )
}

export default function MetalStand({ x = 0, side = 'left' }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-0.72, -0.82)
    s.lineTo(0.0, 0.74)
    s.lineTo(0.72, -0.82)
    s.lineTo(-0.72, -0.82)
    return s
  }, [])

  const brassPoints = {
    top: [0, 0.04, 0],
    frontBase: [0, -1.52, 0.72],
    rearBase: [0, -1.52, -0.72],
  }

  return (
    <group position={[x, -0.74, 0]}>
      <mesh castShadow receiveShadow rotation={[0, Math.PI / 2, 0]}>
        <extrudeGeometry args={[shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 1 }]} />
        <meshStandardMaterial color="#050706" metalness={0.56} roughness={0.46} />
      </mesh>

      <CylinderBetween start={brassPoints.top} end={brassPoints.frontBase} radius={0.025} />
      <CylinderBetween start={brassPoints.top} end={brassPoints.rearBase} radius={0.025} />
      <CylinderBetween start={brassPoints.frontBase} end={brassPoints.rearBase} radius={0.025} />

      <mesh castShadow receiveShadow position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.18, 0.18, 0.2, 28]} />
        <meshStandardMaterial color="#090d0c" metalness={0.7} roughness={0.38} />
      </mesh>
      <mesh castShadow position={[side === 'right' ? 0.09 : -0.09, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.045, 20]} />
        <meshStandardMaterial color="#c09243" metalness={0.86} roughness={0.26} />
      </mesh>

      <mesh receiveShadow castShadow position={[0, -1.55, 0.52]}>
        <boxGeometry args={[0.32, 0.055, 0.24]} />
        <meshStandardMaterial color="#070909" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh receiveShadow castShadow position={[0, -1.55, -0.52]}>
        <boxGeometry args={[0.32, 0.055, 0.24]} />
        <meshStandardMaterial color="#070909" metalness={0.5} roughness={0.5} />
      </mesh>
    </group>
  )
}
