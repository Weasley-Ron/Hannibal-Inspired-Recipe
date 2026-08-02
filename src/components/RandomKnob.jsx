import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import * as THREE from 'three'

export default function RandomKnob({ spinDegrees = 0, onRandom, disabled = false }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const target = THREE.MathUtils.degToRad(spinDegrees)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, target, 5.5, delta)
  })

  const brass = hovered && !disabled ? '#ddb461' : '#b88a3f'

  return (
    <group
      ref={groupRef}
      position={[1.86, 0, 0]}
      scale={[0.88, 0.88, 0.88]}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        if (!disabled) onRandom?.()
      }}
    >
      <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.23, 0.23, 0.18, 40]} />
        <meshStandardMaterial color={brass} metalness={0.9} roughness={0.24} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.115, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.31, 0.31, 0.075, 42]} />
        <meshStandardMaterial color={brass} metalness={0.88} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0.16, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.235, 0.016, 8, 34]} />
        <meshStandardMaterial color="#2f2515" metalness={0.85} roughness={0.36} />
      </mesh>
      <mesh castShadow position={[0.205, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.045, 30]} />
        <meshStandardMaterial color="#d7aa56" metalness={0.9} roughness={0.24} />
      </mesh>
      {Array.from({ length: 18 }).map((_, index) => {
        const angle = (index / 18) * Math.PI * 2
        const y = Math.cos(angle) * 0.31
        const z = Math.sin(angle) * 0.31
        return (
          <mesh key={index} castShadow position={[0.155, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.04, 0.012, 0.035]} />
            <meshStandardMaterial color="#4b3518" metalness={0.74} roughness={0.36} />
          </mesh>
        )
      })}
    </group>
  )
}
