export default function BrassAxle({ length = 4.75 }) {
  return (
    <group>
      <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, length, 32]} />
        <meshStandardMaterial color="#b98a3d" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.038, 0.038, length + 0.18, 24]} />
        <meshStandardMaterial color="#f0cf83" metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  )
}
